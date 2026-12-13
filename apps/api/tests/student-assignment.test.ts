import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Role } from '@prisma/client';
import { prisma } from '../src/prisma';
import {
  getStudentAssignment,
  joinInstructorGroup,
  removeStudentFromInstructor,
} from '../src/services/studentAssignmentService';

const TEST_EMAIL = 'assignment-test@sanpedro.edu.ph';

describe('student clinical instructor assignment', () => {
  let instructorId = '';
  let studentId = '';

  beforeAll(async () => {
    const instructor = await prisma.user.findUnique({
      where: { email: 'instructor@sanpedro.edu.ph' },
      select: { id: true },
    });
    if (!instructor) throw new Error('Demo clinical instructor was not seeded');
    instructorId = instructor.id;

    const student = await prisma.user.create({
      data: {
        email: TEST_EMAIL,
        passwordHash: 'test',
        firstName: 'Assignment',
        lastName: 'Test',
        role: Role.STUDENT,
        studentFacultyId: 'TEST-001',
      },
      select: { id: true },
    });
    studentId = student.id;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: TEST_EMAIL } });
  });

  it('joins by invitation code and exposes only the assigned instructor', async () => {
    const instructor = await joinInstructorGroup(studentId, ' apexci01 ');
    expect(instructor.id).toBe(instructorId);

    const assignment = await getStudentAssignment(studentId);
    expect(assignment?.id).toBe(instructorId);
  });

  it('removes the student from the instructor group', async () => {
    await removeStudentFromInstructor(instructorId, studentId);

    const updated = await prisma.user.findUnique({
      where: { id: studentId },
      select: { clinicalInstructorId: true },
    });
    expect(updated?.clinicalInstructorId).toBeNull();
  });
});
