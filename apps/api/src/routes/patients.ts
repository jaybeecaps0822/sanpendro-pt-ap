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

patientsRouter.get('/', asyncHandler(async (req: AuthedRequest, res) => {
  const q = String(req.query.q ?? '').trim();
  const where: any = { deletedAt: null };
  if (q) where.OR = [{ fullName: { contains: q, mode: 'insensitive' } }, { patientCode: { contains: q, mode: 'insensitive' } }];
  if (req.user!.role === 'STUDENT') where.createdById = req.user!.id;
  else where.assignedCiId = req.user!.id;
  const rows = await prisma.patient.findMany({ where, include: patientInclude, orderBy: { updatedAt: 'desc' }, take: 100 });
  res.json(rows);
}));

patientsRouter.post('/', requireRole('STUDENT'), asyncHandler(async (req: AuthedRequest, res) => {
  const input = patientSchema.parse(req.body);
  const initialNotes = z.object({ SUBJECTIVE: z.record(z.any()).optional(), OBJECTIVE: z.record(z.any()).optional(), ASSESSMENT: z.record(z.any()).optional(), PLAN: z.record(z.any()).optional() }).optional().parse(req.body.initialNotes);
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
