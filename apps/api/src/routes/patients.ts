import { Router } from 'express';
import { patientSchema, SOAP_CONTENT_SCHEMAS } from '@apex/shared';
import { z } from 'zod';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/error';
import { requireAuth, requireRole, AuthedRequest } from '../middleware/auth';
import { audit } from '../lib/audit';
import { httpError } from '../lib/http';

export const patientsRouter = Router();
patientsRouter.use(requireAuth);
const patientInclude = { soapNotes: { where: { isCurrent: true }, select: { id: true, section: true, status: true, updatedAt: true } }, _count: { select: { tasks: true } } } as const;

function dobVariants(dob: Date | string | null | undefined): string[] {
  if (!dob) return [];
  const d = dob instanceof Date ? dob : new Date(dob);
  if (Number.isNaN(d.getTime())) return [String(dob).toLowerCase()];
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const pad = (n: number) => String(n).padStart(2, '0');
  const isoLocal = `${y}-${pad(m)}-${pad(day)}`;
  const isoUtc = d.toISOString().slice(0, 10);
  const slashUs = `${pad(m)}/${pad(day)}/${y}`;
  const slashShort = `${m}/${day}/${y}`;
  const dashUs = `${pad(m)}-${pad(day)}-${y}`;
  const longPh = d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
  const fullMonth = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  return [isoLocal, isoUtc, slashUs, slashShort, dashUs, longPh, fullMonth].map((s) => s.toLowerCase());
}

patientsRouter.get('/', asyncHandler(async (req: AuthedRequest, res) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const field = String(req.query.field ?? 'all').trim().toLowerCase();
  const sortBy = String(req.query.sortBy ?? 'visitDate').trim();
  const sortDir = String(req.query.sortDir ?? 'desc').trim().toLowerCase() === 'asc' ? 'asc' : 'desc';
  const where: any = { deletedAt: null };
  if (req.user!.role === 'STUDENT') where.createdById = req.user!.id;
  else where.assignedCiId = req.user!.id;
  const rows = await prisma.patient.findMany({ where, include: patientInclude, orderBy: { updatedAt: 'desc' }, take: 200 });

  const filtered = !q
    ? rows
    : rows.filter((row: any) => {
        const matchName = String(row.fullName ?? '').toLowerCase().includes(q);
        const matchId =
          String(row.patientCode ?? '').toLowerCase().includes(q) ||
          String(row.id ?? '').toLowerCase().includes(q);
        const matchDob = dobVariants(row.dateOfBirth).some((v) => v.includes(q));
        if (field === 'name') return matchName;
        if (field === 'id') return matchId;
        if (field === 'dob') return matchDob;
        return matchName || matchId || matchDob;
      });

  const factor = sortDir === 'asc' ? 1 : -1;
  const sorted = [...filtered].sort((a: any, b: any) => {
    if (sortBy === 'name') {
      return (
        String(a.fullName ?? '').localeCompare(String(b.fullName ?? ''), undefined, {
          sensitivity: 'base',
        }) * factor
      );
    }
    const ta = new Date(a.dateOfEvaluation ?? a.updatedAt ?? 0).getTime() || 0;
    const tb = new Date(b.dateOfEvaluation ?? b.updatedAt ?? 0).getTime() || 0;
    return (ta - tb) * factor;
  });

  res.json(sorted);
}));

patientsRouter.post('/', requireRole('STUDENT'), asyncHandler(async (req: AuthedRequest, res) => {
  const input = patientSchema.parse(req.body);
  const initialNotes = z.object({ SUBJECTIVE: z.record(z.string(), z.any()).optional(), OBJECTIVE: z.record(z.string(), z.any()).optional(), ASSESSMENT: z.record(z.string(), z.any()).optional(), PLAN: z.record(z.string(), z.any()).optional() }).optional().parse(req.body.initialNotes);
  const last = await prisma.patient.findFirst({ where: { patientCode: { startsWith: 'PT-' } }, orderBy: { patientCode: 'desc' }, select: { patientCode: true } });
  const nextNum = Math.max(1, Number(last?.patientCode?.slice(3) ?? 0) + 1);
  const patientCode = `PT-${String(nextNum).padStart(4, '0')}`;
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  const patient = await prisma.patient.create({
    data: {
      ...input,
      dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : null,
      referringDate: input.referringDate ? new Date(input.referringDate) : null,
      dateOfEvaluation: input.dateOfEvaluation ? new Date(input.dateOfEvaluation) : null,
      patientCode, createdById: req.user!.id, assignedCiId: user?.clinicalInstructorId ?? null,
      soapNotes: { create: ['SUBJECTIVE','OBJECTIVE','ASSESSMENT','PLAN'].map(section => { const raw = initialNotes?.[section as keyof typeof initialNotes] ?? {}; const parsed = SOAP_CONTENT_SCHEMAS[section as keyof typeof SOAP_CONTENT_SCHEMAS].parse(raw); return { section: section as any, authorId: req.user!.id, content: parsed as any, status: Object.keys(raw).length ? 'IN_PROGRESS' as any : 'DRAFT' as any }; }) },
    }, include: patientInclude,
  });
  const initialSavedNotes = await prisma.soapNote.findMany({ where: { patientId: patient.id, isCurrent: true } });
  if (initialSavedNotes.length) await prisma.soapNoteRevision.createMany({ data: initialSavedNotes.map((note) => ({ noteId: note.id, revisionNumber: 1, content: note.content as object, status: note.status, changeType: 'DRAFT_SAVE', changedById: req.user!.id })) });
  await audit({ userId: req.user!.id, action: 'PATIENT_CREATE', entity: 'Patient', entityId: patient.id, after: { patientCode, fullName: patient.fullName }, ip: req.ip });
  res.status(201).json(patient);
}));

patientsRouter.get('/:id', asyncHandler(async (req: AuthedRequest, res) => {
  const patient = await prisma.patient.findFirst({ where: { id: req.params.id, deletedAt: null }, include: { soapNotes: { orderBy: [{ section: 'asc' }, { version: 'desc' }] }, tasks: { orderBy: { dueDate: 'asc' } } } });
  if (!patient) throw httpError(404, 'Patient record not found');
  if (req.user!.role === 'STUDENT' && patient.createdById !== req.user!.id) throw httpError(403, 'You do not have access to this patient');
  if (req.user!.role === 'CLINICAL_INSTRUCTOR' && patient.assignedCiId !== req.user!.id) throw httpError(403, 'You do not have access to this patient');
  res.json(patient);
}));
