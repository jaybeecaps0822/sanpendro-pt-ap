/* APEX demo seed — DEVELOPMENT ONLY. Wipes and recreates demo data. */
import { PrismaClient, Role, SoapSection, NoteStatus, TaskType, TaskSource, NotificationType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const PASSWORD = 'Apex2026!';

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: 'instructor@sanpedro.edu.ph' } });
  if (existing && process.env.SEED_WIPE !== '1') {
    console.log('Seed data already present. Re-run with SEED_WIPE=1 to reset demo data.');
    return;
  }
  console.log('Wiping and reseeding demo data…');
  await prisma.$transaction([
    prisma.notification.deleteMany(),
    prisma.task.deleteMany(),
    prisma.soapNote.deleteMany(),
    prisma.patient.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.passwordResetToken.deleteMany(),
    prisma.emailVerificationToken.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const hash = await bcrypt.hash(PASSWORD, 12);
  const now = new Date();
  const daysFromNow = (d: number, h = 9) => { const t = new Date(now); t.setDate(t.getDate() + d); t.setHours(h, 0, 0, 0); return t; };

  const ci = await prisma.user.create({
    data: {
      firstName: 'Maria', lastName: 'Santos', email: 'instructor@sanpedro.edu.ph',
      role: Role.CLINICAL_INSTRUCTOR, studentFacultyId: 'FAC-0042', cohort: 'PT Faculty',
      invitationCode: 'APEXCI01',
      passwordHash: hash, emailVerifiedAt: now, avatarSeed: 'ms',
    },
  });

  const aj = await prisma.user.create({
    data: {
      firstName: 'AJ', lastName: 'Reyes', email: 'aj.reyes@sanpedro.edu.ph',
      role: Role.STUDENT, studentFacultyId: '2021-00123', cohort: 'PT-4A',
      passwordHash: hash, emailVerifiedAt: now, avatarSeed: 'aj', clinicalInstructorId: ci.id,
    },
  });
  const kg = await prisma.user.create({
    data: { firstName: 'Karla', lastName: 'Gomez', email: 'karla.gomez@sanpedro.edu.ph',
      role: Role.STUDENT, studentFacultyId: '2021-00087', cohort: 'PT-4A', passwordHash: hash,
      emailVerifiedAt: now, clinicalInstructorId: ci.id, avatarSeed: 'kg' },
  });
  const mdl = await prisma.user.create({
    data: { firstName: 'Mark', lastName: 'De Leon', email: 'mark.deleon@sanpedro.edu.ph',
      role: Role.STUDENT, studentFacultyId: '2021-00102', cohort: 'PT-4A', passwordHash: hash,
      emailVerifiedAt: now, clinicalInstructorId: ci.id, avatarSeed: 'mdl' },
  });
  const pd = await prisma.user.create({
    data: { firstName: 'Pearl', lastName: 'Dinopol', email: 'pearl.dinopol@sanpedro.edu.ph',
      role: Role.STUDENT, studentFacultyId: '2021-00119', cohort: 'PT-4A', passwordHash: hash,
      emailVerifiedAt: now, clinicalInstructorId: ci.id, avatarSeed: 'pd' },
  });

  const mkPatient = (code: string, fullName: string, sex: string, ageYears: number, evalISO: string, dx: string) =>
    prisma.patient.create({
      data: {
        patientCode: code, fullName, sex, dateOfBirth: new Date(now.getFullYear() - ageYears, 4, 12),
        nationality: 'Filipino', language: 'Filipino / English', civilStatus: 'Single',
        handedness: 'Right', religion: 'Catholic', typeOfPatient: 'New patient',
        referringPhysician: 'Dr. L. Herrera', referringDate: new Date(evalISO),
        rehabilitationPhysician: 'Dr. P. Villanueva', dateOfEvaluation: new Date(evalISO),
        medicalDiagnosis: dx, createdById: aj.id, assignedCiId: ci.id,
        createdAt: new Date(evalISO), updatedAt: new Date(evalISO),
      },
    });

  const migs = await mkPatient('PT-0001', 'Rodrigo “Uncle Migs” Gomez', 'M', 21, '2026-09-25T09:00:00.000Z', 'Knee osteoarthritis (R)');
  const kha = await mkPatient('PT-0002', 'Aileen “Ate” Kha', 'F', 34, '2026-09-24T09:00:00.000Z', 'Low back pain, mechanical');
  const jas = await mkPatient('PT-0003', 'Jasmine “Jas” Dinopol', 'F', 28, '2026-09-22T09:00:00.000Z', 'Shoulder impingement syndrome (L)');

  const mkNote = (patientId: string, section: SoapSection, status: NoteStatus, content: object, over: object = {}) =>
    prisma.soapNote.create({
      data: { patientId, section, status, content, authorId: aj.id, isCurrent: true, ...over },
    });

  await mkNote(migs.id, SoapSection.SUBJECTIVE, NoteStatus.IN_PROGRESS, {
    chiefComplaint: { text: 'Right knee pain when going down stairs', verbatim: '“Sumakit yung tuhod ko pag baba ng hagdan.”', notes: '' },
    hpi: { onset: 'Gradual', mechanism: 'Insidious onset', location: 'Right knee — medial joint line', duration: '3 months', frequency: 'Intermittent', character: 'Aching', aggravating: 'Stairs, prolonged standing, squatting', relieving: 'Rest, ice', nprs: 6, irritability: 'Moderate', chronological: '', previousConsultations: 'None', previousTreatments: 'Self-medication (paracetamol)', additional: '' },
    patientGoals: 'Go back to jogging without knee pain.',
    priorLevelFunction: 'Independent in ADLs; jogged 3×/week before onset.',
    currentLevelFunction: 'Difficulty with stairs and squatting; ADLs preserved with pacing.',
    familyHealthHx: [
      { condition: 'Hypertension', patient: '−', paternal: '+', maternal: '+' },
      { condition: 'Diabetes Mellitus', patient: '−', paternal: '+', maternal: '−' },
      { condition: 'Osteoarthritis', patient: '+', paternal: '−', maternal: '+' },
      { condition: 'Rheumatoid Arthritis', patient: '−', paternal: '−', maternal: '−' },
    ],
    familyHxSignificance: 'Maternal OA increases likelihood of progression.',
    medications: [{ medication: 'Paracetamol', dosage: '500 mg', frequency: 'PRN, up to 3×/day', indication: 'Knee pain' }],
    pastMedicalSurgicalHistory: [{ procedureDiagnosis: 'None significant', date: '', remarksStatus: '—' }],
    otherAncillaryProcedures: [],
  });
  await mkNote(migs.id, SoapSection.OBJECTIVE, NoteStatus.DRAFT, {});
  await mkNote(migs.id, SoapSection.ASSESSMENT, NoteStatus.DRAFT, {});
  await mkNote(migs.id, SoapSection.PLAN, NoteStatus.DRAFT, {});

  await mkNote(kha.id, SoapSection.SUBJECTIVE, NoteStatus.SUBMITTED_FOR_REVIEW, {
    chiefComplaint: { text: 'Low back pain radiating to right buttock', verbatim: '', notes: '' },
    hpi: { onset: 'Sudden', mechanism: 'Traumatic injury', location: 'Lumbar region, right paraspinals', duration: '2 weeks', frequency: 'Constant', character: 'Sharp', aggravating: 'Prolonged sitting', relieving: 'Walking, heat', nprs: 7, irritability: 'High', chronological: '', previousConsultations: 'ER consult — NSAIDs given', previousTreatments: 'NSAIDs, rest 3 days', additional: '' },
    patientGoals: 'Return to office work without pain.',
    medications: [], familyHealthHx: [], pastMedicalSurgicalHistory: [], otherAncillaryProcedures: [],
  }, { submittedAt: daysFromNow(-1, 15) });
  await mkNote(kha.id, SoapSection.OBJECTIVE, NoteStatus.DRAFT, {});
  await mkNote(kha.id, SoapSection.ASSESSMENT, NoteStatus.DRAFT, {});
  await mkNote(kha.id, SoapSection.PLAN, NoteStatus.DRAFT, {});

  await mkNote(jas.id, SoapSection.SUBJECTIVE, NoteStatus.IN_PROGRESS, {});
  await mkNote(jas.id, SoapSection.OBJECTIVE, NoteStatus.DRAFT, {});
  await mkNote(jas.id, SoapSection.ASSESSMENT, NoteStatus.DRAFT, {});
  await mkNote(jas.id, SoapSection.PLAN, NoteStatus.DRAFT, {});

  const seededNotes = await prisma.soapNote.findMany({ where: { isCurrent: true } });
  if (seededNotes.length) await prisma.soapNoteRevision.createMany({ data: seededNotes.map((note) => ({ noteId: note.id, revisionNumber: 1, content: note.content as object, status: note.status, changeType: 'DRAFT_SAVE', changedById: note.authorId })) });

  // Tasks (mirror design P06/P22: "CREATE A PLAN OF CARE FOR PATIENT JAS")
  const mkTask = (assigneeId: string, patientId: string | null, type: TaskType, title: string, dueOffset: number, source: TaskSource, assignedById?: string) =>
    prisma.task.create({ data: { assigneeId, patientId, type, title, dueDate: daysFromNow(dueOffset), source, assignedById } });

  await mkTask(aj.id, jas.id, TaskType.CREATE_PLAN_OF_CARE, 'CREATE A PLAN OF CARE FOR PATIENT JAS', 2, TaskSource.SYSTEM);
  await mkTask(aj.id, migs.id, TaskType.SUBMIT_SUBJECTIVE, 'Submit Subjective Interview — Patient Gomez', 0, TaskSource.SYSTEM);
  await mkTask(aj.id, migs.id, TaskType.ISSUE_OUTCOME_MEASURE, 'Issue Outcome Measure (LEFS) — Patient Gomez', 1, TaskSource.CI, ci.id);
  await mkTask(aj.id, kha.id, TaskType.SUBMIT_OBJECTIVE, 'Submit Objective Findings — Patient Kha', 3, TaskSource.SYSTEM);
  await mkTask(aj.id, jas.id, TaskType.SCHEDULE_REEVALUATION, 'Schedule Re-evaluation — Patient Dinopol', 6, TaskSource.CI, ci.id);
  await mkTask(aj.id, null, TaskType.UPDATE_CONSENT_FORM, 'Update Consent Form — Patient Garcia', -1, TaskSource.SYSTEM);
  await mkTask(ci.id, kha.id, TaskType.REVIEW_SUBMISSION, 'Review Subjective — Patient Kha (submitted by AJ)', 1, TaskSource.SYSTEM);

  await prisma.notification.createMany({
    data: [
      { userId: aj.id, patientId: jas.id, type: NotificationType.DEADLINE, title: 'Plan of Care due this week', body: 'CREATE A PLAN OF CARE FOR PATIENT JAS — due in 2 days.' },
      { userId: aj.id, patientId: kha.id, type: NotificationType.REVIEW_UPDATE, title: 'Ate Kha — Submitted for review', body: 'Your Subjective note was submitted for CI review.' },
      { userId: aj.id, patientId: migs.id, type: NotificationType.TASK_REMINDER, title: 'Objective findings due', body: 'Submit Objective Findings — Patient Gomez.' },
      { userId: ci.id, patientId: kha.id, type: NotificationType.SUBMISSION, title: 'New submission from AJ', body: 'Subjective — Patient Kha (Aileen Kha) is awaiting your review.' },
    ],
  });

  await prisma.auditLog.create({ data: { userId: aj.id, action: 'SEED', entity: 'Database', after: { seed: true } } });
  console.log('Seed complete:');
  console.log('  CI      instructor@sanpedro.edu.ph  / Apex2026!');
  console.log('  Student aj.reyes@sanpedro.edu.ph      / Apex2026!');
  console.log('  (+ karla.gomez@, mark.deleon@, pearl.dinopol@ — same password)');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
