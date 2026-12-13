import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/error';
import { requireAuth, requireRole, AuthedRequest } from '../middleware/auth';
import { audit } from '../lib/audit';
import {
  ensureInstructorInvitationCode,
  getStudentAssignment,
  joinInstructorGroup,
  regenerateInstructorInvitationCode,
  removeStudentFromInstructor,
} from '../services/studentAssignmentService';

const joinSchema = z.object({
  invitationCode: z.string().trim().min(8).max(12),
});

export const studentsRouter = Router();
studentsRouter.use(requireAuth);

studentsRouter.get(
  '/assignment',
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthedRequest, res) => {
    res.json({ clinicalInstructor: await getStudentAssignment(req.user!.id) });
  }),
);

studentsRouter.post(
  '/join',
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthedRequest, res) => {
    const input = joinSchema.parse(req.body);
    const clinicalInstructor = await joinInstructorGroup(req.user!.id, input.invitationCode);
    await audit({
      userId: req.user!.id,
      action: 'STUDENT_CI_ASSIGN',
      entity: 'User',
      entityId: clinicalInstructor.id,
      after: { clinicalInstructorId: clinicalInstructor.id },
      ip: req.ip,
    });
    res.json({ clinicalInstructor });
  }),
);

studentsRouter.get(
  '/invitation-code',
  requireRole('CLINICAL_INSTRUCTOR'),
  asyncHandler(async (req: AuthedRequest, res) => {
    res.json({ invitationCode: await ensureInstructorInvitationCode(req.user!.id) });
  }),
);

studentsRouter.post(
  '/invitation-code/regenerate',
  requireRole('CLINICAL_INSTRUCTOR'),
  asyncHandler(async (req: AuthedRequest, res) => {
    const invitationCode = await regenerateInstructorInvitationCode(req.user!.id);
    await audit({
      userId: req.user!.id,
      action: 'CI_INVITATION_CODE_REGENERATE',
      entity: 'User',
      entityId: req.user!.id,
      after: { invitationCode },
      ip: req.ip,
    });
    res.json({ invitationCode });
  }),
);

studentsRouter.delete(
  '/:id',
  requireRole('CLINICAL_INSTRUCTOR'),
  asyncHandler(async (req: AuthedRequest, res) => {
    await removeStudentFromInstructor(req.user!.id, req.params.id);
    await audit({
      userId: req.user!.id,
      action: 'CI_STUDENT_REMOVE',
      entity: 'User',
      entityId: req.params.id,
      ip: req.ip,
    });
    res.status(204).end();
  }),
);

studentsRouter.get(
  '/',
  requireRole('CLINICAL_INSTRUCTOR'),
  asyncHandler(async (req: AuthedRequest, res) => {
    const rows = await prisma.user.findMany({
      where: { role: 'STUDENT', clinicalInstructorId: req.user!.id, deletedAt: null },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        studentFacultyId: true,
        cohort: true,
        _count: {
          select: {
            patients: true,
            tasksAssigned: { where: { status: 'PENDING' } },
          },
        },
      },
      orderBy: { lastName: 'asc' },
    });
    res.json(rows);
  }),
);
