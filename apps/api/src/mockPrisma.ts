import crypto from 'crypto';
import bcrypt from 'bcryptjs';

type AnyRec = Record<string, any>;

function uuid() {
  return crypto.randomUUID();
}

function clone<T>(v: T): T {
  if (v instanceof Date) return new Date(v.getTime()) as unknown as T;
  if (Array.isArray(v)) return v.map(clone) as unknown as T;
  if (v && typeof v === 'object') {
    const out: AnyRec = {};
    for (const [k, val] of Object.entries(v)) out[k] = clone(val);
    return out as T;
  }
  return v;
}

function compareValues(a: any, b: any): number {
  if (a === b) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  const av = a instanceof Date ? a.getTime() : a;
  const bv = b instanceof Date ? b.getTime() : b;
  if (av < bv) return -1;
  if (av > bv) return 1;
  return 0;
}

function applyOrderBy(rows: AnyRec[], orderBy: any): AnyRec[] {
  if (!orderBy) return rows;
  const specs = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...rows].sort((a, b) => {
    for (const spec of specs) {
      for (const [field, dir] of Object.entries(spec)) {
        const cmp = compareValues(a[field], b[field]);
        if (cmp !== 0) return dir === 'desc' ? -cmp : cmp;
      }
    }
    return 0;
  });
}

export function createMockPrisma() {
  const now = new Date();
  const daysFromNow = (d: number, h = 9) => {
    const t = new Date(now);
    t.setDate(t.getDate() + d);
    t.setHours(h, 0, 0, 0);
    return t;
  };

  // Pre-hash Apex2026! synchronously at startup so login works immediately
  const demoPasswordHash = bcrypt.hashSync('Apex2026!', 10);

  const ciId = uuid();
  const ajId = uuid();
  const kgId = uuid();
  const mdlId = uuid();
  const pdId = uuid();

  const users: AnyRec[] = [
    {
      id: ciId,
      email: 'instructor@sanpedro.edu.ph',
      passwordHash: demoPasswordHash,
      firstName: 'Maria',
      middleName: null,
      lastName: 'Santos',
      role: 'CLINICAL_INSTRUCTOR',
      studentFacultyId: 'FAC-0042',
      cohort: 'PT Faculty',
      avatarSeed: 'ms',
      avatarUrl: null,
      age: null,
      birthday: null,
      contactNumber: null,
      timezone: 'Asia/Manila',
      clinicalInstructorId: null,
      invitationCode: 'APEXCI01',
      emailVerifiedAt: now,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
    {
      id: ajId,
      email: 'aj.reyes@sanpedro.edu.ph',
      passwordHash: demoPasswordHash,
      firstName: 'AJ',
      middleName: null,
      lastName: 'Reyes',
      role: 'STUDENT',
      studentFacultyId: '2021-00123',
      cohort: 'PT-4A',
      avatarSeed: 'aj',
      avatarUrl: null,
      age: null,
      birthday: null,
      contactNumber: null,
      timezone: 'Asia/Manila',
      clinicalInstructorId: ciId,
      emailVerifiedAt: now,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
    {
      id: kgId,
      email: 'karla.gomez@sanpedro.edu.ph',
      passwordHash: demoPasswordHash,
      firstName: 'Karla',
      middleName: null,
      lastName: 'Gomez',
      role: 'STUDENT',
      studentFacultyId: '2021-00087',
      cohort: 'PT-4A',
      avatarSeed: 'kg',
      avatarUrl: null,
      age: null,
      birthday: null,
      contactNumber: null,
      timezone: 'Asia/Manila',
      clinicalInstructorId: ciId,
      emailVerifiedAt: now,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
    {
      id: mdlId,
      email: 'mark.deleon@sanpedro.edu.ph',
      passwordHash: demoPasswordHash,
      firstName: 'Mark',
      middleName: null,
      lastName: 'De Leon',
      role: 'STUDENT',
      studentFacultyId: '2021-00102',
      cohort: 'PT-4A',
      avatarSeed: 'mdl',
      avatarUrl: null,
      age: null,
      birthday: null,
      contactNumber: null,
      timezone: 'Asia/Manila',
      clinicalInstructorId: ciId,
      emailVerifiedAt: now,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
    {
      id: pdId,
      email: 'pearl.dinopol@sanpedro.edu.ph',
      passwordHash: demoPasswordHash,
      firstName: 'Pearl',
      middleName: null,
      lastName: 'Dinopol',
      role: 'STUDENT',
      studentFacultyId: '2021-00119',
      cohort: 'PT-4A',
      avatarSeed: 'pd',
      avatarUrl: null,
      age: null,
      birthday: null,
      contactNumber: null,
      timezone: 'Asia/Manila',
      clinicalInstructorId: ciId,
      emailVerifiedAt: now,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
  ];

  const migsId = uuid();
  const khaId = uuid();
  const jasId = uuid();

  const mkPatient = (
    id: string,
    patientCode: string,
    fullName: string,
    sex: string,
    ageYears: number,
    evalISO: string,
    medicalDiagnosis: string,
  ): AnyRec => ({
    id,
    patientCode,
    fullName,
    sex,
    dateOfBirth: new Date(now.getFullYear() - ageYears, 4, 12),
    address: null,
    nationality: 'Filipino',
    language: 'Filipino / English',
    civilStatus: 'Single',
    contactNumber: null,
    occupation: null,
    handedness: 'Right',
    religion: 'Catholic',
    typeOfPatient: 'New patient',
    referringPhysician: 'Dr. L. Herrera',
    referringDate: new Date(evalISO),
    rehabilitationPhysician: 'Dr. P. Villanueva',
    dateOfEvaluation: new Date(evalISO),
    medicalDiagnosis,
    informantName: null,
    informantRelationship: null,
    informantReliability: null,
    createdById: ajId,
    assignedCiId: ciId,
    createdAt: new Date(evalISO),
    updatedAt: new Date(evalISO),
    deletedAt: null,
  });

  const patients: AnyRec[] = [
    mkPatient(migsId, 'PT-0001', 'Rodrigo “Uncle Migs” Gomez', 'M', 21, '2026-09-25T09:00:00.000Z', 'Knee osteoarthritis (R)'),
    mkPatient(khaId, 'PT-0002', 'Aileen “Ate” Kha', 'F', 34, '2026-09-24T09:00:00.000Z', 'Low back pain, mechanical'),
    mkPatient(jasId, 'PT-0003', 'Jasmine “Jas” Dinopol', 'F', 28, '2026-09-22T09:00:00.000Z', 'Shoulder impingement syndrome (L)'),
  ];

  const mkNote = (patientId: string, section: string, status: string, content: AnyRec, over: AnyRec = {}): AnyRec => ({
    id: uuid(),
    patientId,
    section,
    version: 1,
    status,
    content,
    authorId: ajId,
    isCurrent: true,
    submittedAt: null,
    reviewedAt: null,
    reviewedById: null,
    reviewComment: null,
    createdAt: now,
    updatedAt: now,
    ...over,
  });

  const soapNotes: AnyRec[] = [
    mkNote(migsId, 'SUBJECTIVE', 'IN_PROGRESS', {
      chiefComplaint: { text: 'Right knee pain when going down stairs', verbatim: '“Sumakit yung tuhod ko pag baba ng hagdan.”', notes: '' },
      hpi: {
        onset: 'Gradual',
        mechanism: 'Insidious onset',
        location: 'Right knee — medial joint line',
        duration: '3 months',
        frequency: 'Intermittent',
        character: 'Aching',
        aggravating: 'Stairs, prolonged standing, squatting',
        relieving: 'Rest, ice',
        nprs: 6,
        irritability: 'Moderate',
        chronological: '',
        previousConsultations: 'None',
        previousTreatments: 'Self-medication (paracetamol)',
        additional: '',
      },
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
    }),
    mkNote(migsId, 'OBJECTIVE', 'DRAFT', {}),
    mkNote(migsId, 'ASSESSMENT', 'DRAFT', {}),
    mkNote(migsId, 'PLAN', 'DRAFT', {}),
    mkNote(
      khaId,
      'SUBJECTIVE',
      'SUBMITTED_FOR_REVIEW',
      {
        chiefComplaint: { text: 'Low back pain radiating to right buttock', verbatim: '', notes: '' },
        hpi: {
          onset: 'Sudden',
          mechanism: 'Traumatic injury',
          location: 'Lumbar region, right paraspinals',
          duration: '2 weeks',
          frequency: 'Constant',
          character: 'Sharp',
          aggravating: 'Prolonged sitting',
          relieving: 'Walking, heat',
          nprs: 7,
          irritability: 'High',
          chronological: '',
          previousConsultations: 'ER consult — NSAIDs given',
          previousTreatments: 'NSAIDs, rest 3 days',
          additional: '',
        },
        patientGoals: 'Return to office work without pain.',
        medications: [],
        familyHealthHx: [],
        pastMedicalSurgicalHistory: [],
        otherAncillaryProcedures: [],
      },
      { submittedAt: daysFromNow(-1, 15) },
    ),
    mkNote(khaId, 'OBJECTIVE', 'DRAFT', {}),
    mkNote(khaId, 'ASSESSMENT', 'DRAFT', {}),
    mkNote(khaId, 'PLAN', 'DRAFT', {}),
    mkNote(jasId, 'SUBJECTIVE', 'IN_PROGRESS', {}),
    mkNote(jasId, 'OBJECTIVE', 'DRAFT', {}),
    mkNote(jasId, 'ASSESSMENT', 'DRAFT', {}),
    mkNote(jasId, 'PLAN', 'DRAFT', {}),
  ];

  const soapNoteRevisions: AnyRec[] = soapNotes.map((note) => ({
    id: uuid(),
    noteId: note.id,
    revisionNumber: 1,
    content: clone(note.content),
    status: note.status,
    changeType: 'DRAFT_SAVE',
    comment: null,
    changedById: note.authorId,
    createdAt: now,
  }));

  const mkTask = (
    assigneeId: string,
    patientId: string | null,
    type: string,
    title: string,
    dueOffset: number,
    source: string,
    assignedById?: string,
  ): AnyRec => ({
    id: uuid(),
    patientId,
    assigneeId,
    assignedById: assignedById ?? null,
    type,
    title,
    dueDate: daysFromNow(dueOffset),
    status: 'PENDING',
    source,
    relatedSection: null,
    createdAt: now,
    completedAt: null,
  });

  const tasks: AnyRec[] = [
    mkTask(ajId, jasId, 'CREATE_PLAN_OF_CARE', 'CREATE A PLAN OF CARE FOR PATIENT JAS', 2, 'SYSTEM'),
    mkTask(ajId, migsId, 'SUBMIT_SUBJECTIVE', 'Submit Subjective Interview — Patient Gomez', 0, 'SYSTEM'),
    mkTask(ajId, migsId, 'ISSUE_OUTCOME_MEASURE', 'Issue Outcome Measure (LEFS) — Patient Gomez', 1, 'CI', ciId),
    mkTask(ajId, khaId, 'SUBMIT_OBJECTIVE', 'Submit Objective Findings — Patient Kha', 3, 'SYSTEM'),
    mkTask(ajId, jasId, 'SCHEDULE_REEVALUATION', 'Schedule Re-evaluation — Patient Dinopol', 6, 'CI', ciId),
    mkTask(ajId, null, 'UPDATE_CONSENT_FORM', 'Update Consent Form — Patient Garcia', -1, 'SYSTEM'),
    mkTask(ciId, khaId, 'REVIEW_SUBMISSION', 'Review Subjective — Patient Kha (submitted by AJ)', 1, 'SYSTEM'),
  ];

  const notifications: AnyRec[] = [
    { id: uuid(), userId: ajId, taskId: null, patientId: jasId, type: 'DEADLINE', title: 'Plan of Care due this week', body: 'CREATE A PLAN OF CARE FOR PATIENT JAS — due in 2 days.', readAt: null, createdAt: now },
    { id: uuid(), userId: ajId, taskId: null, patientId: khaId, type: 'REVIEW_UPDATE', title: 'Ate Kha — Submitted for review', body: 'Your Subjective note was submitted for CI review.', readAt: null, createdAt: now },
    { id: uuid(), userId: ajId, taskId: null, patientId: migsId, type: 'TASK_REMINDER', title: 'Objective findings due', body: 'Submit Objective Findings — Patient Gomez.', readAt: null, createdAt: now },
    { id: uuid(), userId: ciId, taskId: null, patientId: khaId, type: 'SUBMISSION', title: 'New submission from AJ', body: 'Subjective — Patient Kha (Aileen Kha) is awaiting your review.', readAt: null, createdAt: now },
  ];

  const refreshTokens: AnyRec[] = [];
  const passwordResetTokens: AnyRec[] = [];
  const emailVerificationTokens: AnyRec[] = [];
  const patientDrafts: AnyRec[] = [];
  const appointments: AnyRec[] = [];
  const auditLogs: AnyRec[] = [];

  const tables: Record<string, AnyRec[]> = {
    user: users,
    refreshToken: refreshTokens,
    passwordResetToken: passwordResetTokens,
    emailVerificationToken: emailVerificationTokens,
    patient: patients,
    soapNote: soapNotes,
    soapNoteRevision: soapNoteRevisions,
    task: tasks,
    notification: notifications,
    patientDraft: patientDrafts,
    appointment: appointments,
    auditLog: auditLogs,
  };

  function resolveRelation(modelName: string, row: AnyRec, relName: string): any {
    if (modelName === 'user') {
      if (relName === 'mentor') return row.clinicalInstructorId ? users.find((u) => u.id === row.clinicalInstructorId) ?? null : null;
      if (relName === 'students') return users.filter((u) => u.clinicalInstructorId === row.id);
      if (relName === 'patients') return patients.filter((p) => p.createdById === row.id);
      if (relName === 'tasksAssigned') return tasks.filter((t) => t.assigneeId === row.id);
    }
    if (modelName === 'refreshToken') {
      if (relName === 'user') return users.find((u) => u.id === row.userId) ?? null;
    }
    if (modelName === 'patient') {
      if (relName === 'soapNotes') return soapNotes.filter((n) => n.patientId === row.id);
      if (relName === 'tasks') return tasks.filter((t) => t.patientId === row.id);
      if (relName === 'appointments') return appointments.filter((a) => a.patientId === row.id);
    }
    if (modelName === 'soapNote') {
      if (relName === 'patient') return patients.find((p) => p.id === row.patientId) ?? null;
      if (relName === 'author') return users.find((u) => u.id === row.authorId) ?? null;
      if (relName === 'reviewedBy') return row.reviewedById ? users.find((u) => u.id === row.reviewedById) ?? null : null;
      if (relName === 'revisions') return soapNoteRevisions.filter((r) => r.noteId === row.id);
    }
    if (modelName === 'soapNoteRevision') {
      if (relName === 'changedBy') return users.find((u) => u.id === row.changedById) ?? null;
      if (relName === 'note') return soapNotes.find((n) => n.id === row.noteId) ?? null;
    }
    if (modelName === 'task') {
      if (relName === 'patient') return row.patientId ? patients.find((p) => p.id === row.patientId) ?? null : null;
      if (relName === 'assignedBy') return row.assignedById ? users.find((u) => u.id === row.assignedById) ?? null : null;
      if (relName === 'assignee') return users.find((u) => u.id === row.assigneeId) ?? null;
    }
    if (modelName === 'appointment') {
      if (relName === 'patient') return patients.find((p) => p.id === row.patientId) ?? null;
      if (relName === 'assignee') return users.find((u) => u.id === row.assigneeId) ?? null;
      if (relName === 'createdBy') return users.find((u) => u.id === row.createdById) ?? null;
    }
    return null;
  }

  const relationTargets: Record<string, Record<string, string>> = {
    user: { mentor: 'user', students: 'user', patients: 'patient', tasksAssigned: 'task' },
    refreshToken: { user: 'user' },
    patient: { soapNotes: 'soapNote', tasks: 'task', appointments: 'appointment' },
    soapNote: { patient: 'patient', author: 'user', reviewedBy: 'user', revisions: 'soapNoteRevision' },
    soapNoteRevision: { changedBy: 'user', note: 'soapNote' },
    task: { patient: 'patient', assignedBy: 'user', assignee: 'user' },
    appointment: { patient: 'patient', assignee: 'user', createdBy: 'user' },
  };

  function matchesWhere(modelName: string, row: AnyRec, where: AnyRec): boolean {
    if (!where) return true;
    for (const [key, cond] of Object.entries(where)) {
      if (cond === undefined) continue;
      if (key === 'OR' && Array.isArray(cond)) {
        if (!cond.some((sub) => matchesWhere(modelName, row, sub))) return false;
        continue;
      }
      if (key === 'AND' && Array.isArray(cond)) {
        if (!cond.every((sub) => matchesWhere(modelName, row, sub))) return false;
        continue;
      }
      const targetModel = relationTargets[modelName]?.[key];
      if (targetModel && cond && typeof cond === 'object' && !Array.isArray(cond) && !(cond instanceof Date)) {
        const rel = resolveRelation(modelName, row, key);
        if (!rel || Array.isArray(rel) || !matchesWhere(targetModel, rel, cond)) return false;
        continue;
      }
      const val = row[key];
      if (cond === null) {
        if (val !== null && val !== undefined) return false;
      } else if (cond && typeof cond === 'object' && !(cond instanceof Date)) {
        if ('equals' in cond && val !== cond.equals) return false;
        if ('not' in cond && val === cond.not) return false;
        if ('startsWith' in cond && (typeof val !== 'string' || !val.startsWith(cond.startsWith))) return false;
        if ('contains' in cond) {
          if (typeof val !== 'string') return false;
          const needle = String(cond.contains);
          if (cond.mode === 'insensitive') {
            if (!val.toLowerCase().includes(needle.toLowerCase())) return false;
          } else if (!val.includes(needle)) {
            return false;
          }
        }
        if ('gt' in cond && (val == null || !(val instanceof Date ? val.getTime() > new Date(cond.gt).getTime() : val > cond.gt))) return false;
        if ('gte' in cond && (val == null || !(val instanceof Date ? val.getTime() >= new Date(cond.gte).getTime() : val >= cond.gte))) return false;
        if ('lt' in cond && (val == null || !(val instanceof Date ? val.getTime() < new Date(cond.lt).getTime() : val < cond.lt))) return false;
        if ('lte' in cond && (val == null || !(val instanceof Date ? val.getTime() <= new Date(cond.lte).getTime() : val <= cond.lte))) return false;
      } else {
        if (val !== cond) return false;
      }
    }
    return true;
  }

  function shapeRow(modelName: string, row: AnyRec, query?: { include?: AnyRec; select?: AnyRec }): AnyRec {
    const out: AnyRec = query?.select ? {} : clone(row);
    const spec = query?.select ?? query?.include;
    if (query?.select) {
      for (const [k, v] of Object.entries(query.select)) {
        if (!v || k === '_count' || relationTargets[modelName]?.[k]) continue;
        out[k] = clone(row[k]);
      }
    }
    if (spec) {
      for (const [k, v] of Object.entries(spec)) {
        if (!v) continue;
        if (k === '_count' && typeof v === 'object' && v.select) {
          const counts: AnyRec = {};
          for (const [relName, relFilter] of Object.entries(v.select as AnyRec)) {
            const rel = resolveRelation(modelName, row, relName);
            const targetModel = relationTargets[modelName]?.[relName];
            if (Array.isArray(rel)) {
              if (relFilter && typeof relFilter === 'object' && (relFilter as AnyRec).where && targetModel) {
                counts[relName] = rel.filter((item) => matchesWhere(targetModel, item, (relFilter as AnyRec).where)).length;
              } else {
                counts[relName] = rel.length;
              }
            } else {
              counts[relName] = rel ? 1 : 0;
            }
          }
          out._count = counts;
          continue;
        }
        const targetModel = relationTargets[modelName]?.[k];
        if (!targetModel) continue;
        const rel = resolveRelation(modelName, row, k);
        const subQuery = typeof v === 'object' ? v : undefined;
        if (Array.isArray(rel)) {
          let filtered = subQuery?.where ? rel.filter((item) => matchesWhere(targetModel, item, subQuery.where)) : rel;
          if (subQuery?.orderBy) filtered = applyOrderBy(filtered, subQuery.orderBy);
          if (typeof subQuery?.take === 'number') filtered = filtered.slice(0, subQuery.take);
          out[k] = filtered.map((item) => shapeRow(targetModel, item, subQuery));
        } else {
          out[k] = rel ? shapeRow(targetModel, rel, subQuery) : null;
        }
      }
    }
    return out;
  }

  function makeModel(modelName: string) {
    const rows = tables[modelName];
    return {
      async findUnique(args: AnyRec) {
        const found = rows.find((r) => matchesWhere(modelName, r, args?.where));
        return found ? shapeRow(modelName, found, args) : null;
      },
      async findFirst(args: AnyRec = {}) {
        let filtered = rows.filter((r) => matchesWhere(modelName, r, args?.where));
        filtered = applyOrderBy(filtered, args?.orderBy);
        const found = filtered[0];
        return found ? shapeRow(modelName, found, args) : null;
      },
      async findMany(args: AnyRec = {}) {
        let filtered = rows.filter((r) => matchesWhere(modelName, r, args?.where));
        filtered = applyOrderBy(filtered, args?.orderBy);
        if (typeof args?.take === 'number') filtered = filtered.slice(0, args.take);
        return filtered.map((r) => shapeRow(modelName, r, args));
      },
      async create(args: AnyRec) {
        const ts = new Date();
        const data = { ...args.data };
        const nestedSoapNotes = data?.soapNotes?.create;
        if (data?.soapNotes) delete data.soapNotes;

        const record: AnyRec = {
          id: data.id ?? uuid(),
          createdAt: data.createdAt ?? ts,
          updatedAt: data.updatedAt ?? ts,
          ...data,
        };
        if (modelName === 'user') {
          record.deletedAt = record.deletedAt ?? null;
          record.middleName = record.middleName ?? null;
          record.cohort = record.cohort ?? null;
          record.emailVerifiedAt = record.emailVerifiedAt ?? null;
          record.clinicalInstructorId = record.clinicalInstructorId ?? null;
          record.invitationCode = record.invitationCode ?? null;
          record.avatarSeed = record.avatarSeed ?? null;
          record.timezone = record.timezone ?? 'Asia/Manila';
        } else if (modelName === 'patient') {
          record.deletedAt = record.deletedAt ?? null;
        } else if (modelName === 'soapNote') {
          record.version = record.version ?? 1;
          record.isCurrent = record.isCurrent ?? true;
          record.submittedAt = record.submittedAt ?? null;
          record.reviewedAt = record.reviewedAt ?? null;
          record.reviewedById = record.reviewedById ?? null;
          record.reviewComment = record.reviewComment ?? null;
        } else if (modelName === 'task') {
          record.status = record.status ?? 'PENDING';
          record.completedAt = record.completedAt ?? null;
        } else if (modelName === 'notification') {
          record.readAt = record.readAt ?? null;
        } else if (modelName === 'appointment') {
          record.status = record.status ?? 'SCHEDULED';
        } else if (modelName === 'refreshToken') {
          record.revokedAt = record.revokedAt ?? null;
        } else if (modelName === 'passwordResetToken' || modelName === 'emailVerificationToken') {
          record.usedAt = record.usedAt ?? null;
        }
        rows.push(record);

        if (modelName === 'patient' && Array.isArray(nestedSoapNotes)) {
          for (const n of nestedSoapNotes) {
            soapNotes.push({
              id: uuid(),
              patientId: record.id,
              version: 1,
              isCurrent: true,
              submittedAt: null,
              reviewedAt: null,
              reviewedById: null,
              reviewComment: null,
              createdAt: ts,
              updatedAt: ts,
              ...n,
            });
          }
        }
        return shapeRow(modelName, record, args);
      },
      async createMany(args: AnyRec) {
        const list = Array.isArray(args?.data) ? args.data : [];
        for (const item of list) {
          await this.create({ data: item });
        }
        return { count: list.length };
      },
      async update(args: AnyRec) {
        const target = rows.find((r) => matchesWhere(modelName, r, args?.where));
        if (!target) throw new Error(`Record not found in ${modelName}`);
        for (const [k, v] of Object.entries(args?.data ?? {})) {
          if (v !== undefined) target[k] = v;
        }
        if ('updatedAt' in target) target.updatedAt = new Date();
        return shapeRow(modelName, target, args);
      },
      async updateMany(args: AnyRec) {
        let count = 0;
        for (const r of rows) {
          if (matchesWhere(modelName, r, args?.where)) {
            for (const [k, v] of Object.entries(args?.data ?? {})) {
              if (v !== undefined) r[k] = v;
            }
            if ('updatedAt' in r) r.updatedAt = new Date();
            count++;
          }
        }
        return { count };
      },
      async deleteMany(args: AnyRec = {}) {
        let count = 0;
        for (let i = rows.length - 1; i >= 0; i--) {
          if (matchesWhere(modelName, rows[i], args?.where)) {
            rows.splice(i, 1);
            count++;
          }
        }
        return { count };
      },
      async aggregate(args: AnyRec = {}) {
        const filtered = rows.filter((r) => matchesWhere(modelName, r, args?.where));
        const res: AnyRec = {};
        if (args?._max) {
          res._max = {};
          for (const field of Object.keys(args._max)) {
            let max: any = null;
            for (const r of filtered) {
              if (r[field] != null && (max === null || r[field] > max)) max = r[field];
            }
            res._max[field] = max;
          }
        }
        return res;
      },
    };
  }

  const client: AnyRec = {
    $queryRaw: async () => [{ '?column?': 1 }],
    $disconnect: async () => {},
  };

  for (const name of Object.keys(tables)) {
    client[name] = makeModel(name);
  }

  client.$transaction = async (arg: any) => {
    if (typeof arg === 'function') return arg(client);
    if (Array.isArray(arg)) return Promise.all(arg);
    return [];
  };

  return client;
}
