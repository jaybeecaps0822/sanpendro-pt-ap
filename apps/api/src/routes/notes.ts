import { Router } from 'express';
import { z } from 'zod';
import { SOAP_CONTENT_SCHEMAS } from '@apex/shared';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/error';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { audit } from '../lib/audit';
import { httpError } from '../lib/http';

export const notesRouter = Router();
notesRouter.use(requireAuth);
const saveSchema = z.object({ content: z.record(z.string(), z.any()), action: z.enum(['save', 'submit']).default('save') });

async function assertNoteAccess(noteId: string, req: AuthedRequest) {
  const note = await prisma.soapNote.findUnique({ where: { id: noteId }, include: { patient: true } });
  if (!note) throw httpError(404, 'Note not found');
  if (req.user!.role === 'STUDENT' && note.authorId !== req.user!.id) throw httpError(403, 'You do not have access to this note');
  if (req.user!.role === 'CLINICAL_INSTRUCTOR' && note.patient.assignedCiId !== req.user!.id) throw httpError(403, 'You do not have access to this note');
  return note;
}

async function createRevision(tx: any, note: any, changedById: string, changeType: 'DRAFT_SAVE'|'SUBMIT'|'RETURN'|'REVIEW_COMPLETE', comment?: string | null) {
  const aggregate = await tx.soapNoteRevision.aggregate({ where: { noteId: note.id }, _max: { revisionNumber: true } });
  return tx.soapNoteRevision.create({ data: {
    noteId: note.id, revisionNumber: (aggregate._max.revisionNumber ?? 0) + 1,
    content: note.content as object, status: note.status, changeType, comment: comment ?? null, changedById,
  } });
}

notesRouter.put('/:id', asyncHandler(async (req: AuthedRequest, res) => {
  const data = saveSchema.parse(req.body);
  const note = await assertNoteAccess(req.params.id, req);
  if (note.status === 'COMPLETED') throw httpError(409, 'Completed notes are read-only');
  if (note.status === 'SUBMITTED_FOR_REVIEW') throw httpError(409, 'This note is awaiting instructor review and is read-only');
  const content = SOAP_CONTENT_SCHEMAS[note.section].parse(data.content);
  const status = data.action === 'submit' ? 'SUBMITTED_FOR_REVIEW' : (note.status === 'DRAFT' ? 'IN_PROGRESS' : note.status);
  const updated = await prisma.$transaction(async (tx) => {
    const saved = await tx.soapNote.update({ where: { id: note.id }, data: { content: content as any, status: status as any, submittedAt: data.action === 'submit' ? new Date() : note.submittedAt } });
    await createRevision(tx, saved, req.user!.id, data.action === 'submit' ? 'SUBMIT' : 'DRAFT_SAVE');
    return saved;
  });
  if (data.action === 'submit' && note.patient.assignedCiId) {
    await prisma.notification.create({ data: { userId: note.patient.assignedCiId, patientId: note.patientId, type: 'SUBMISSION', title: 'New note submitted for review', body: `${note.section.toLowerCase()} documentation for ${note.patient.fullName} is ready.` } });
  }
  await audit({ userId: req.user!.id, action: data.action === 'submit' ? 'NOTE_SUBMIT' : 'NOTE_SAVE', entity: 'SoapNote', entityId: note.id, before: { status: note.status }, after: { status: updated.status }, ip: req.ip });
  res.json(updated);
}));

notesRouter.get('/:id/revisions', asyncHandler(async (req: AuthedRequest, res) => {
  const note = await assertNoteAccess(req.params.id, req);
  const revisions = await prisma.soapNoteRevision.findMany({ where: { noteId: note.id }, include: { changedBy: { select: { id: true, firstName: true, lastName: true, role: true } } }, orderBy: { revisionNumber: 'desc' }, take: 100 });
  res.json(revisions);
}));

notesRouter.post('/:id/review', asyncHandler(async (req: AuthedRequest, res) => {
  if (req.user!.role !== 'CLINICAL_INSTRUCTOR') throw httpError(403, 'Only clinical instructors may review notes');
  const body = z.object({ decision: z.enum(['complete', 'return']), comment: z.string().trim().max(2000).optional() }).parse(req.body);
  const note = await assertNoteAccess(req.params.id, req);
  if (note.status !== 'SUBMITTED_FOR_REVIEW') throw httpError(409, 'Only submitted notes can be reviewed');
  const status = body.decision === 'complete' ? 'COMPLETED' : 'RETURNED_FOR_REVISION';
  const updated = await prisma.$transaction(async (tx) => {
    const saved = await tx.soapNote.update({ where: { id: note.id }, data: { status, reviewedAt: new Date(), reviewedById: req.user!.id, reviewComment: body.comment ?? null } });
    await createRevision(tx, saved, req.user!.id, body.decision === 'complete' ? 'REVIEW_COMPLETE' : 'RETURN', body.comment);
    return saved;
  });
  await prisma.notification.create({ data: { userId: note.authorId, patientId: note.patientId, type: 'REVIEW_UPDATE', title: body.decision === 'complete' ? 'Documentation marked reviewed' : 'Documentation returned for revision', body: body.comment || `${note.section.toLowerCase()} documentation for ${note.patient.fullName} was ${body.decision === 'complete' ? 'marked as reviewed' : 'returned for revision'}.` } });
  await audit({ userId: req.user!.id, action: body.decision === 'complete' ? 'NOTE_REVIEW_COMPLETE' : 'NOTE_REVIEW_RETURN', entity: 'SoapNote', entityId: note.id, before: { status: note.status }, after: { status: updated.status, comment: body.comment }, ip: req.ip });
  res.json(updated);
}));
