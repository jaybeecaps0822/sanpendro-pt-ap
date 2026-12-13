import crypto from 'crypto';
import { prisma } from '../prisma';
import { httpError } from '../lib/http';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 8;

export function normalizeInvitationCode(code: string) {
  return code.trim().toUpperCase().replace(/[\s-]/g, '');
}

function randomInvitationCode() {
  const bytes = crypto.randomBytes(CODE_LENGTH);
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

export async function generateUniqueInvitationCode() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = randomInvitationCode();
    const existing = await prisma.user.findUnique({
      where: { invitationCode: code },
      select: { id: true },
    });
    if (!existing) return code;
  }
  throw httpError(500, 'Could not generate a unique invitation code');
}

export async function ensureInstructorInvitationCode(instructorId: string) {
  const instructor = await prisma.user.findUnique({
    where: { id: instructorId },
    select: { role: true, invitationCode: true },
  });
  if (!instructor || instructor.role !== 'CLINICAL_INSTRUCTOR') {
    throw httpError(403, 'Only clinical instructors can access invitation codes');
  }
  if (instructor.invitationCode) return instructor.invitationCode;

  const code = await generateUniqueInvitationCode();
  await prisma.user.update({
    where: { id: instructorId },
    data: { invitationCode: code },
  });
  return code;
}

export async function regenerateInstructorInvitationCode(instructorId: string) {
  const instructor = await prisma.user.findUnique({
    where: { id: instructorId },
    select: { role: true },
  });
  if (!instructor || instructor.role !== 'CLINICAL_INSTRUCTOR') {
    throw httpError(403, 'Only clinical instructors can manage invitation codes');
  }

  const code = await generateUniqueInvitationCode();
  await prisma.user.update({
    where: { id: instructorId },
    data: { invitationCode: code },
  });
  return code;
}

export async function getStudentAssignment(studentId: string) {
  const student = await prisma.user.findUnique({
    where: { id: studentId },
    select: {
      role: true,
      mentor: {
        select: {
          id: true,
          firstName: true,
          middleName: true,
          lastName: true,
          email: true,
          studentFacultyId: true,
        },
      },
    },
  });
  if (!student || student.role !== 'STUDENT') {
    throw httpError(403, 'Only students can view their clinical instructor assignment');
  }
  return student.mentor;
}

export async function joinInstructorGroup(studentId: string, rawCode: string) {
  const code = normalizeInvitationCode(rawCode);
  const instructor = await prisma.user.findFirst({
    where: {
      role: 'CLINICAL_INSTRUCTOR',
      invitationCode: code,
      deletedAt: null,
    },
    select: {
      id: true,
      firstName: true,
      middleName: true,
      lastName: true,
      email: true,
      studentFacultyId: true,
    },
  });
  if (!instructor) throw httpError(404, 'No clinical instructor was found for that invitation code');

  const student = await prisma.user.findUnique({
    where: { id: studentId },
    select: { role: true, clinicalInstructorId: true },
  });
  if (!student || student.role !== 'STUDENT') {
    throw httpError(403, 'Only students can join a clinical instructor group');
  }
  if (student.clinicalInstructorId === instructor.id) {
    throw httpError(409, 'You are already assigned to this clinical instructor');
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: studentId },
      data: { clinicalInstructorId: instructor.id },
    });
    await tx.patient.updateMany({
      where: { createdById: studentId, deletedAt: null },
      data: { assignedCiId: instructor.id },
    });
  });

  return instructor;
}

export async function removeStudentFromInstructor(instructorId: string, studentId: string) {
  const student = await prisma.user.findFirst({
    where: {
      id: studentId,
      role: 'STUDENT',
      clinicalInstructorId: instructorId,
      deletedAt: null,
    },
    select: { id: true },
  });
  if (!student) throw httpError(404, 'This student is not assigned to you');

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: studentId },
      data: { clinicalInstructorId: null },
    });
    await tx.patient.updateMany({
      where: {
        createdById: studentId,
        assignedCiId: instructorId,
        deletedAt: null,
      },
      data: { assignedCiId: null },
    });
  });
}
