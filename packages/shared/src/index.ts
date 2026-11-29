// ============================================================
// APEX — shared design tokens, enums and validation schemas
// Single source of truth for web + api.
// ============================================================

// ---------- Design tokens (from Canva / APEX BRANDING) ----------
export const TOKENS = {
  colors: {
    navy: '#022a4b',
    blue: '#0d4769',
    teal: '#4b95a9',
    white: '#ffffff',
    pageWash: '#e9eef3',      // light blue-grey page background
    cardShadow: 'rgba(2, 42, 75, 0.18)',
    gold: '#f5b301',          // CI badge accent (notifications)
    red: '#d64545',
  },
  fonts: {
    display: "'Fredoka', 'Hangout', 'Century Gothic', sans-serif",
    body: "'Century Gothic', 'Futura', 'Avenir Next', sans-serif",
  },
} as const;

// ---------- Enums (mirror Prisma) ----------
export const ROLES = ['STUDENT', 'CLINICAL_INSTRUCTOR'] as const;
export type Role = (typeof ROLES)[number];

export const SOAP_SECTIONS = ['SUBJECTIVE', 'OBJECTIVE', 'ASSESSMENT', 'PLAN'] as const;
export type SoapSection = (typeof SOAP_SECTIONS)[number];

export const NOTE_STATUSES = [
  'DRAFT',
  'IN_PROGRESS',
  'SUBMITTED_FOR_REVIEW',
  'RETURNED_FOR_REVISION',
  'COMPLETED',
] as const;
export type NoteStatus = (typeof NOTE_STATUSES)[number];

export const STATUS_LABEL: Record<NoteStatus, string> = {
  DRAFT: 'Draft',
  IN_PROGRESS: 'In Progress',
  SUBMITTED_FOR_REVIEW: 'Submitted for Review',
  RETURNED_FOR_REVISION: 'Returned for Revision',
  COMPLETED: 'Completed',
};

export const MECHANISM_OPTIONS = [
  'Insidious onset',
  'Traumatic injury',
  'Repetitive strain',
  'Postural stress',
  'Post-surgical',
] as const;

export const IRRITABILITY_OPTIONS = ['Low', 'Moderate', 'High'] as const;
export const ONSET_OPTIONS = ['Sudden', 'Gradual'] as const;
export const FREQUENCY_OPTIONS = ['Constant', 'Intermittent', 'Occasional'] as const;
export const CHARACTER_OPTIONS = [
  'Sharp', 'Dull', 'Aching', 'Burning', 'Tingling', 'Numbness', 'Radiating', 'Stabbing',
] as const;

export const PROBLEM_CATEGORIES = ['IMPAIRMENT', 'ACTIVITY_LIMITATION', 'PARTICIPATION_RESTRICTION'] as const;
export const GOAL_LEVELS = ['IMPAIRMENT', 'ACTIVITY', 'PARTICIPATION'] as const;
export const GOAL_HORIZONS = ['STG', 'LTG'] as const;

export const TASK_TYPES = [
  'CREATE_PLAN_OF_CARE',
  'SUBMIT_SUBJECTIVE',
  'SUBMIT_OBJECTIVE',
  'SUBMIT_ASSESSMENT',
  'SUBMIT_PLAN',
  'REVIEW_SUBMISSION',
  'RETURN_REVISION',
  'ISSUE_OUTCOME_MEASURE',
  'SCHEDULE_REEVALUATION',
  'UPDATE_CONSENT_FORM',
  'CUSTOM',
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const TASK_TYPE_LABEL: Record<TaskType, string> = {
  CREATE_PLAN_OF_CARE: 'Create Plan of Care',
  SUBMIT_SUBJECTIVE: 'Submit Subjective Interview',
  SUBMIT_OBJECTIVE: 'Submit Objective Findings',
  SUBMIT_ASSESSMENT: 'Clinical Assessment & PT Diagnosis',
  SUBMIT_PLAN: 'Submit Plan of Care',
  REVIEW_SUBMISSION: 'Review Student Documentation',
  RETURN_REVISION: 'Return for Revision',
  ISSUE_OUTCOME_MEASURE: 'Issue Outcome Measure',
  SCHEDULE_REEVALUATION: 'Schedule Re-evaluation',
  UPDATE_CONSENT_FORM: 'Update Consent Form',
  CUSTOM: 'Task',
};

export const MMT_GRADES = [
  { grade: '5+', description: 'Full available ROM, against gravity, strong manual resistance' },
  { grade: '4+', description: 'Full available ROM, against gravity, nearly strong manual resistance' },
  { grade: '4',  description: 'Full available ROM, against gravity, moderate manual resistance' },
  { grade: '4−', description: 'Full available ROM, against gravity, nearly moderate manual resistance' },
  { grade: '3+', description: 'Full available ROM, against gravity, slight manual resistance' },
  { grade: '3',  description: 'Full available ROM, against gravity, no resistance' },
  { grade: '3−', description: 'At least 50% but not full ROM, against gravity, no resistance' },
  { grade: '2+', description: 'Full available ROM, gravity minimized, slight manual resistance' },
  { grade: '2',  description: 'Full available ROM, gravity minimized, no resistance' },
  { grade: '2−', description: 'At least 50% but not full ROM, gravity minimized, no resistance' },
  { grade: '1+', description: 'Minimal observable motion (<50% ROM), gravity minimized, no resistance' },
  { grade: '1',  description: 'No observable motion, palpable muscle contraction, no resistance' },
] as const;

export const DTR_LEGEND = [
  { grade: '1+', description: 'Trace' },
  { grade: '2+', description: 'Normal' },
  { grade: '3+', description: 'Brisk' },
  { grade: '4+', description: 'Clonus' },
] as const;

export const POSTURAL_SEGMENTS = [
  'HEAD', 'CERVICAL', 'SHOULDER', 'THORACIC', 'LUMBAR', 'PELVIS', 'HIP', 'KNEE', 'ANKLE_FOOT',
] as const;

export const SEED_FAMILY_CONDITIONS = [
  'Hypertension', 'Diabetes Mellitus', 'Osteoarthritis', 'Rheumatoid Arthritis',
] as const;

// Expandable tests & measures library (Kit O.2.9) — ships behind FEATURE_EXPANDED_LIBRARY flag
// pending approval against the official APEX scope.
export const EXPANDED_LIBRARY = [
  'Anthropometric Measurements',
  'Gait Assessment',
  'Balance Assessment',
  'Sensory Assessment',
  'Reflex Assessment',
  'Muscle Tone Assessment',
  'Coordination Assessment',
  'Muscle Length Assessment',
  'Joint Mobility Assessment',
  'Functional Mobility Assessment',
  'Aerobic Capacity and Endurance',
  'Cranial Nerve Assessment',
  'Developmental Assessment',
  'Other Tests and Measures',
] as const;

// ============================================================
// Zod validation schemas (shared client ↔ server)
// ============================================================
import { z } from 'zod';

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[a-z]/, 'Include a lowercase letter')
  .regex(/[A-Z]/, 'Include an uppercase letter')
  .regex(/[0-9]/, 'Include a number');

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
});

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, 'First name is required').max(80),
    middleName: z.string().trim().max(80).optional().or(z.literal('')),
    lastName: z.string().trim().min(1, 'Last name is required').max(80),
    email: z.string().trim().toLowerCase().email('Enter a valid institutional email'),
    studentFacultyId: z.string().trim().min(3, 'Student/Faculty ID is required').max(40),
    role: z.enum(ROLES),
    password: passwordSchema,
    confirmPassword: z.string(),
    cohort: z.string().trim().max(40).optional().or(z.literal('')),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: passwordSchema,
});

export const patientSchema = z.object({
  fullName: z.string().trim().min(2, 'Patient name is required').max(160),
  sex: z.string().trim().max(20).optional().or(z.literal('')),
  dateOfBirth: z.string().datetime().optional().nullable().or(z.literal('')),
  address: z.string().trim().max(300).optional().or(z.literal('')),
  nationality: z.string().trim().max(80).optional().or(z.literal('')),
  language: z.string().trim().max(80).optional().or(z.literal('')),
  civilStatus: z.string().trim().max(40).optional().or(z.literal('')),
  contactNumber: z.string().trim().max(40).optional().or(z.literal('')),
  occupation: z.string().trim().max(120).optional().or(z.literal('')),
  handedness: z.string().trim().max(20).optional().or(z.literal('')),
  religion: z.string().trim().max(80).optional().or(z.literal('')),
  typeOfPatient: z.string().trim().max(80).optional().or(z.literal('')),
  referringPhysician: z.string().trim().max(160).optional().or(z.literal('')),
  referringDate: z.string().datetime().optional().nullable().or(z.literal('')),
  rehabilitationPhysician: z.string().trim().max(160).optional().or(z.literal('')),
  dateOfEvaluation: z.string().datetime().optional().nullable().or(z.literal('')),
  medicalDiagnosis: z.string().trim().max(500).optional().or(z.literal('')),
  informantName: z.string().trim().max(160).optional().or(z.literal('')),
  informantRelationship: z.string().trim().max(80).optional().or(z.literal('')),
  informantReliability: z.string().trim().max(80).optional().or(z.literal('')),
});
export type PatientInput = z.infer<typeof patientSchema>;

// Structured SOAP document contracts. These schemas validate shape and basic
// measurements only; they intentionally never infer or generate clinical content.
const textValue = z.string().max(5000).optional().default('');
const rowText = z.object({ id: z.string().optional() }).catchall(z.union([z.string().max(1000), z.number(), z.boolean(), z.null()]));
const rowArray = z.array(rowText).max(250).default([]);
export const subjectiveContentSchema = z.object({
  chiefComplaint: z.object({ text: textValue, verbatim: textValue, notes: textValue }).default({}),
  hpi: z.object({ onset: textValue, mechanism: textValue, location: textValue, duration: textValue, frequency: textValue, character: textValue, aggravating: textValue, relieving: textValue, nprs: z.union([z.number().min(0).max(10), z.literal(''), z.undefined()]), irritability: textValue, chronological: textValue, previousConsultations: textValue, previousTreatments: textValue, additional: textValue }).passthrough().default({}),
  patientGoals: textValue, priorLevelFunction: textValue, currentLevelFunction: textValue,
  socialHistory: textValue, employmentStatus: textValue, generalHealthStatus: textValue,
  familyHealthHx: z.array(rowText).max(250).default(SEED_FAMILY_CONDITIONS.map((condition) => ({ condition, patient: '−', paternal: '−', maternal: '−' }))), familyHxSignificance: textValue,
  livingEnvironment: z.object({ residenceType: textValue, layout: textValue, stairs: textValue, accessibility: textValue, barriers: textValue, notes: textValue }).passthrough().default({}),
  socialHealthHabits: z.object({ smoking: textValue, alcohol: textValue, diet: textValue, physicalActivity: textValue, notes: textValue }).passthrough().default({}),
  medications: rowArray, pastMedicalSurgicalHistory: rowArray, otherAncillaryProcedures: rowArray,
}).passthrough();
export const objectiveContentSchema = z.object({
  systemsReview: z.object({ cardiovascularPulmonary: z.any().optional(), integumentary: z.any().optional(), musculoskeletal: z.any().optional(), neuromuscular: z.any().optional(), communication: textValue, affect: textValue, cognition: textValue, learningBarriers: textValue, learningStyle: textValue, educationNeeds: textValue }).passthrough().default({}),
  observation: z.object({ ambulatoryStatus: textValue, bodyType: textValue, posturalGaitDeviations: textValue, swelling: textValue, scarsWounds: textValue, atrophy: textValue, assistiveDevices: textValue, orthoses: textValue, notes: textValue }).passthrough().default({}),
  palpation: z.object({ temperature: textValue, spasm: textValue, tenderness: textValue, edema: textValue, notes: textValue }).passthrough().default({}),
  vitals: rowArray, rom: rowArray, mmt: rowArray, posturalAssessment: rowArray, specialTests: rowArray, painScaleAssessment: z.object({ scale: textValue, location: textValue, score: textValue, reference: textValue }).passthrough().default({}), outcomeMeasures: rowArray, expandedLibrary: z.record(z.any()).optional(), significance: textValue,
}).passthrough();
export const assessmentContentSchema = z.object({ diagnosis: textValue, prognosis: textValue, impairments: rowArray, activityLimitations: rowArray, participationRestrictions: rowArray, goals: rowArray.superRefine((rows, ctx) => { rows.forEach((row, index) => { const sessions = Number(row.sessions); if (row.horizon === 'STG' && sessions > 4) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [index, 'sessions'], message: 'STG must be within 4 sessions or fewer' }); if (row.horizon === 'LTG' && sessions > 8) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [index, 'sessions'], message: 'LTG must be within 8 sessions or fewer' }); }); }) }).passthrough();
export const planContentSchema = z.object({ frequency: textValue, duration: textValue, plannedSessions: z.union([z.number().int().min(1).max(999), z.literal(''), z.undefined()]), notes: textValue, interventions: rowArray, homeExerciseProgram: rowArray, education: rowArray, recommendations: rowArray }).passthrough();
export const SOAP_CONTENT_SCHEMAS = { SUBJECTIVE: subjectiveContentSchema, OBJECTIVE: objectiveContentSchema, ASSESSMENT: assessmentContentSchema, PLAN: planContentSchema } as const;
export type SubjectiveContent = z.infer<typeof subjectiveContentSchema>;
export type ObjectiveContent = z.infer<typeof objectiveContentSchema>;
export type AssessmentContent = z.infer<typeof assessmentContentSchema>;
export type PlanContent = z.infer<typeof planContentSchema>;
