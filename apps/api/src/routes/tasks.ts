import { Router } from 'express';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/error';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { audit } from '../lib/audit';
import { httpError } from '../lib/http';
import { z } from 'zod';
export const tasksRouter = Router();
tasksRouter.use(requireAuth);
tasksRouter.get('/', asyncHandler(async (req: AuthedRequest, res) => {
  const status = String(req.query.status ?? '');
  const where: any = { assigneeId: req.user!.id };
  if (status === 'pending') where.status = 'PENDING';
  if (status === 'completed') where.status = 'COMPLETED';
  const rows = await prisma.task.findMany({ where, include: { patient: { select: { id: true, fullName: true, patientCode: true } }, assignedBy: { select: { firstName: true, lastName: true } } }, orderBy: [{ status: 'asc' }, { dueDate: 'asc' }] });
  res.json(rows);
}));

tasksRouter.get('/managed', asyncHandler(async (req: AuthedRequest, res) => {
  if (req.user!.role !== 'CLINICAL_INSTRUCTOR') throw httpError(403, 'Only clinical instructors can view managed tasks');
  const rows = await prisma.task.findMany({ where: { assignedById: req.user!.id }, include: { assignee: { select: { id: true, firstName: true, lastName: true, cohort: true } }, patient: { select: { id: true, fullName: true, patientCode: true } } }, orderBy: [{ status: 'asc' }, { dueDate: 'asc' }] });
  res.json(rows);
}));

tasksRouter.patch('/:id/complete', asyncHandler(async (req: AuthedRequest, res) => {
  const prior = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!prior) throw httpError(404, 'Task not found');
  if (prior.assigneeId !== req.user!.id) throw httpError(403, 'This task belongs to another user');
  const task = await prisma.task.update({ where: { id: prior.id }, data: { status: 'COMPLETED', completedAt: new Date() } });
  await audit({ userId: req.user!.id, action: 'TASK_COMPLETE', entity: 'Task', entityId: task.id, before: { status: prior.status }, after: { status: task.status }, ip: req.ip });
  res.json(task);
}));
const createSchema = z.object({ assigneeId: z.string().uuid(), patientId: z.string().uuid().optional().nullable(), title: z.string().trim().min(3).max(180), dueDate: z.string().datetime().optional(), type: z.enum(['CUSTOM','CREATE_PLAN_OF_CARE','SUBMIT_SUBJECTIVE','SUBMIT_OBJECTIVE','SUBMIT_ASSESSMENT','SUBMIT_PLAN','REVIEW_SUBMISSION','RETURN_REVISION','ISSUE_OUTCOME_MEASURE','SCHEDULE_REEVALUATION','UPDATE_CONSENT_FORM']) });
tasksRouter.post('/', asyncHandler(async (req: AuthedRequest, res) => {
  if (req.user!.role !== 'CLINICAL_INSTRUCTOR') throw httpError(403, 'Only clinical instructors can assign tasks');
  const data = createSchema.parse(req.body);
  const student = await prisma.user.findFirst({ where: { id: data.assigneeId, role: 'STUDENT', clinicalInstructorId: req.user!.id, deletedAt: null } });
  if (!student) throw httpError(403, 'Choose a student assigned to you');
  if (data.patientId) { const patient=await prisma.patient.findFirst({where:{id:data.patientId,assignedCiId:req.user!.id,deletedAt:null}}); if(!patient)throw httpError(403,'Patient is not in your assigned caseload'); }
  const task = await prisma.$transaction(async(tx)=>{const created=await tx.task.create({ data: { ...data, dueDate: data.dueDate ? new Date(data.dueDate) : null, source: 'CI', assignedById: req.user!.id } });await tx.notification.create({data:{userId:student.id,type:'TASK_REMINDER',taskId:created.id,patientId:created.patientId,title:'New task assigned',body:created.title}});return created;});
  await audit({ userId: req.user!.id, action: 'TASK_ASSIGN', entity: 'Task', entityId: task.id, after: { title: task.title, assigneeId: student.id }, ip: req.ip });
  res.status(201).json(task);
}));
