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
  { grade: '5/5', description: 'Full available ROM, against gravity, strong manual resistance' },
  { grade: '5+', description: 'Full available ROM, against gravity, maximal manual resistance' },
  { grade: '4+/5', description: 'Full available ROM, against gravity, nearly strong manual resistance' },
  { grade: '4/5', description: 'Full available ROM, against gravity, moderate manual resistance' },
  { grade: '4−/5', description: 'Full available ROM, against gravity, nearly moderate manual resistance' },
  { grade: '3+/5', description: 'Full available ROM, against gravity, slight manual resistance' },
  { grade: '3/5', description: 'Full available ROM, against gravity, no resistance' },
  { grade: '3−/5', description: 'At least 50% but not full ROM, against gravity, no resistance' },
  { grade: '2+/5', description: 'Full available ROM, gravity minimized, slight manual resistance' },
  { grade: '2/5', description: 'Full available ROM, gravity minimized, no resistance' },
  { grade: '2−/5', description: 'At least 50% but not full ROM, gravity minimized, no resistance' },
  { grade: '1/5', description: 'No observable motion, palpable muscle contraction, no resistance' },
  { grade: '0/5', description: 'No observable motion and no palpable muscle contraction' },
  { grade: '1', description: 'Trace contraction' },
] as const;

export const MMT_GRADE_OPTIONS = [
  '0/5',
  '1/5',
  '2−/5',
  '2/5',
  '2+/5',
  '3−/5',
  '3/5',
  '3+/5',
  '4−/5',
  '4/5',
  '4+/5',
  '5/5',
  'Not Testable (NT)',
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

// ---------- Standardized Demographics & Clinical Dropdown Options ----------
export const NATIONALITIES_LIST = [
  'Filipino',
  'Afghan', 'Albanian', 'Algerian', 'American', 'Andorran', 'Angolan', 'Argentine', 'Armenian',
  'Australian', 'Austrian', 'Azerbaijani', 'Bahamian', 'Bahraini', 'Bangladeshi', 'Barbadian',
  'Belarusian', 'Belgian', 'Belizean', 'Beninese', 'Bhutanese', 'Bolivian', 'Bosnian', 'Botswanan',
  'Brazilian', 'British', 'Bruneian', 'Bulgarian', 'Burkinabe', 'Burmese', 'Burundian', 'Cambodian',
  'Cameroonian', 'Canadian', 'Cape Verdean', 'Central African', 'Chadian', 'Chilean', 'Chinese',
  'Colombian', 'Comoran', 'Congolese', 'Costa Rican', 'Croatian', 'Cuban', 'Cypriot', 'Czech',
  'Danish', 'Djiboutian', 'Dominican', 'Dutch', 'East Timorese', 'Ecuadorean', 'Egyptian', 'Emirati',
  'Equatorial Guinean', 'Eritrean', 'Estonian', 'Ethiopian', 'Fijian', 'Finnish', 'French',
  'Gabonese', 'Gambian', 'Georgian', 'German', 'Ghanaian', 'Greek', 'Grenadian', 'Guatemalan',
  'Guinean', 'Guyanese', 'Haitian', 'Honduran', 'Hungarian', 'Icelandic', 'Indian', 'Indonesian',
  'Iranian', 'Iraqi', 'Irish', 'Israeli', 'Italian', 'Ivorian', 'Jamaican', 'Japanese', 'Jordanian',
  'Kazakh', 'Kenyan', 'Kiribati', 'Korean (North)', 'Korean (South)', 'Kuwaiti', 'Kyrgyz',
  'Laotian', 'Latvian', 'Lebanese', 'Liberian', 'Libyan', 'Liechtensteiner', 'Lithuanian',
  'Luxembourger', 'Macedonian', 'Malagasy', 'Malawian', 'Malaysian', 'Maldivian', 'Malian',
  'Maltese', 'Marshallese', 'Mauritanian', 'Mauritian', 'Mexican', 'Micronesian', 'Moldovan',
  'Monacan', 'Mongolian', 'Montenegrin', 'Moroccan', 'Mozambican', 'Namibian', 'Nauruan',
  'Nepalese', 'New Zealander', 'Nicaraguan', 'Nigerian', 'Nigerien', 'Norwegian', 'Omani',
  'Pakistani', 'Palauan', 'Palestinian', 'Panamanian', 'Papua New Guinean', 'Paraguayan',
  'Peruvian', 'Polish', 'Portuguese', 'Qatari', 'Romanian', 'Russian', 'Rwandan', 'Saint Lucian',
  'Salvadoran', 'Samoan', 'Saudi', 'Scottish', 'Senegalese', 'Serbian', 'Seychellois',
  'Sierra Leonean', 'Singaporean', 'Slovak', 'Slovenian', 'Solomon Islander', 'Somali',
  'South African', 'Spanish', 'Sri Lankan', 'Sudanese', 'Surinamese', 'Swazi', 'Swedish', 'Swiss',
  'Syrian', 'Taiwanese', 'Tajik', 'Tanzanian', 'Thai', 'Togolese', 'Tongan', 'Trinidadian',
  'Tunisian', 'Turkish', 'Turkmen', 'Tuvaluan', 'Ugandan', 'Ukrainian', 'Uruguayan', 'Uzbek',
  'Venezuelan', 'Vietnamese', 'Welsh', 'Yemeni', 'Zambian', 'Zimbabwean',
] as const;

export const CIVIL_STATUS_OPTIONS = [
  'Single', 'Married', 'Separated', 'Divorced', 'Widowed', 'Annulled', 'Not disclosed',
] as const;

export const PATIENT_TYPE_OPTIONS = [
  'Inpatient (IP)', 'Outpatient (OP)',
] as const;

export const SIDE_OPTIONS = ['Right', 'Left'] as const;
export const SYSTEM_STATUS_OPTIONS = ['Unimpaired', 'Impaired'] as const;

export const BP_SITE_OPTIONS = ['Brachial Artery', 'Radial Artery', 'Popliteal Artery', 'Posterior Tibial', 'Dorsalis Pedis'] as const;
export const BP_METHOD_OPTIONS = ['Auscultation', 'Oscillometric', 'Palpation', 'Doppler', 'Other'] as const;
export const BP_POSITION_OPTIONS = ['Sitting', 'Supine', 'Standing', 'Semi-Fowler’s', 'Other'] as const;

export const PR_SITE_OPTIONS = [
  'Radial Artery', 'Brachial Artery', 'Carotid Artery', 'Temporal Artery',
  'Femoral Artery', 'Popliteal Artery', 'Posterior Tibial Artery', 'Dorsalis Pedis Artery',
] as const;
export const PR_METHOD_OPTIONS = ['Palpation', 'Pulse Oximetry', 'Doppler Ultrasound'] as const;
export const PR_POSITION_OPTIONS = ['Sitting', 'Supine', 'Standing', 'Prone', 'Side-lying', 'Others: Specify'] as const;
export const PR_REMARKS_OPTIONS = ['Normal', 'Bradycardic', 'Tachycardic'] as const;

export const RR_BREATHING_PATTERN_OPTIONS = [
  'Diaphragmatic', 'Thoracic', 'Thoracoabdominal', 'Apical', 'Paradoxical', 'Others: Specify',
] as const;
export const RR_METHOD_OPTIONS = ['OI', 'Palpation', 'Auscultation', 'Other: Specify'] as const;
export const RR_POSITION_OPTIONS = ['Sitting', 'Standing', 'Supine', 'Prone', 'Side-lying', 'Others: Specify'] as const;
export const RR_REMARKS_OPTIONS = ['Eupnea', 'Other: Specify'] as const;

export const HR_METHOD_OPTIONS = ['Auscultation', 'Pulse Oximetry', 'Electrocardiography', 'Other: Specify'] as const;
export const HR_POSITION_OPTIONS = ['Sitting', 'Supine', 'Standing', 'Others: Specify'] as const;
export const HR_REMARKS_OPTIONS = ['Normal', 'Bradycardic', 'Tachycardic', 'Bradypnea', 'Tachypnea', 'Others: Specify'] as const;

export const TEMP_SIDE_OPTIONS = ['Right', 'Left', 'N/A'] as const;
export const TEMP_SITE_OPTIONS = ['Axilla', 'Oral', 'Tympanic (Ear)', 'Other: Specify'] as const;
export const TEMP_METHOD_OPTIONS = ['Digital Thermometer', 'Infrared Thermometer', 'Other: Specify'] as const;
export const TEMP_POSITION_OPTIONS = ['Sitting', 'Supine', 'Standing', 'Other: Specify'] as const;

export const SPO2_SITE_OPTIONS = ['Index Finger', 'Middle Finger', 'Thumb', 'Other: Specify'] as const;
export const SPO2_METHOD_OPTIONS = ['Pulse Oximetry', 'Others: Specify'] as const;
export const SPO2_POSITION_OPTIONS = ['Sitting', 'Supine', 'Standing', 'Other: Specify'] as const;
export const SPO2_REMARKS_OPTIONS = ['Normal', 'Desaturation', 'Other: Specify'] as const;

export const PALPATION_TEMPERATURE_OPTIONS = ['Normothermic', 'Warm', 'Cold', 'Other: Specify'] as const;
export const ROM_END_FEEL_OPTIONS = [
  'Soft',
  'Firm',
  'Hard',
  'Empty',
  'Bony',
  'Firm/Bony',
  'Bony/Firm',
  'Soft/Firm',
  'Other: Specify',
] as const;

export const BODY_REGIONS = ['UE', 'LE', 'Cervical', 'Thoracic', 'Lumbar'] as const;
export type BodyRegion = (typeof BODY_REGIONS)[number];

export const ROM_BODY_REGIONS = ['UE', 'LE', 'TMJ', 'Cervical', 'Thoracolumbar'] as const;
export type RomBodyRegion = (typeof ROM_BODY_REGIONS)[number];

export interface RomMovementSpec {
  movement: string;
  normal: string;
  endFeel: string;
  unit?: '°' | 'mm';
  hasSide?: boolean;
}

const romMove = (
  movement: string,
  normal: string,
  endFeel: string,
  options: { hasSide?: boolean; unit?: '°' | 'mm' } = {},
): RomMovementSpec => ({ movement, normal, endFeel, ...options });

export const ROM_CATALOG: Record<RomBodyRegion, Record<string, RomMovementSpec[]>> = {
  UE: {
    Shoulder: [
      romMove('Flexion', '0–180°', 'Firm'),
      romMove('Extension', '180°–0°', 'Firm'),
      romMove('Hyperextension', '0–60°', 'Firm'),
      romMove('Abduction', '0–180°', 'Firm'),
      romMove('Adduction', '180°–0°', 'Firm'),
      romMove('Medial Rotation', '0–70°', 'Firm'),
      romMove('Lateral Rotation', '0–90°', 'Firm'),
    ],
    Elbow: [
      romMove('Flexion', '0–150°', 'Soft'),
      romMove('Extension', '150°–0°', 'Bony'),
      romMove('Supination', '0–80°', 'Firm'),
      romMove('Pronation', '0–80°', 'Firm/Bony'),
    ],
    Wrist: [
      romMove('Flexion', '0–80°', 'Firm'),
      romMove('Extension', '80°–0°', 'Firm'),
      romMove('Hyperextension', '0–70°', 'Firm'),
      romMove('Ulnar Deviation', '0–30°', 'Firm'),
      romMove('Radial Deviation', '0–20°', 'Firm'),
    ],
    'Thumb CMC': [
      romMove('Flexion', '0–15°', 'Soft'),
      romMove('Extension', '15°–0°', 'Firm'),
      romMove('Hyperextension', '0–20°', 'Firm'),
      romMove('Abduction', '0–70°', 'Firm'),
      romMove('Adduction', '70°–0°', 'Soft'),
    ],
    'Thumb MCP': [
      romMove('Flexion', '0–90°', 'Bony/Firm'),
      romMove('Extension', '90°–0°', 'Firm'),
      romMove('Hyperextension', '0–45°', 'Firm'),
      romMove('Abduction', '0–20°', 'Firm'),
      romMove('Adduction', '20°–0°', 'Firm'),
    ],
    'DIP (Thumb)': [
      romMove('Flexion', '0–80°', 'Firm'),
      romMove('Extension', '80°–0°', 'Firm'),
      romMove('Hyperextension', '0–20°', 'Firm'),
    ],
    'PIP (UE)': [
      romMove('Flexion', '0–100°', 'Firm'),
      romMove('Extension', '100°–0°', 'Firm'),
    ],
    'DIP (UE)': [
      romMove('Flexion', '0–90°', 'Firm'),
      romMove('Extension', '90°–0°', 'Firm'),
    ],
  },
  LE: {
    Hip: [
      romMove('Flexion', '0–120°', 'Soft'),
      romMove('Extension', '120°–0°', 'Firm'),
      romMove('Hyperextension', '0–20°', 'Firm'),
      romMove('Abduction', '0–45°', 'Firm'),
      romMove('Adduction', '0–20°', 'Firm'),
      romMove('Horizontal Adduction', '0–30°', 'Firm'),
      romMove('Medial Rotation', '0–45°', 'Firm'),
      romMove('Lateral Rotation', '0–45°', 'Firm'),
    ],
    Knee: [
      romMove('Flexion', '0–135°', 'Soft'),
      romMove('Extension', '135°–0°', 'Firm'),
      romMove('Hyperextension', '0–10°', 'Firm'),
    ],
    Ankle: [
      romMove('Dorsiflexion', '0–20°', 'Firm'),
      romMove('Plantarflexion', '0–50°', 'Firm'),
      romMove('Inversion', '0–35°', 'Firm'),
      romMove('Eversion', '0–15°', 'Firm/Bony'),
    ],
    Subtalar: [
      romMove('Inversion', '0–5°', 'Firm'),
      romMove('Eversion', '0–5°', 'Firm/Bony'),
    ],
    MTP: [
      romMove('Flexion', '0–40°', 'Firm'),
      romMove('Extension', '0–40°', 'Firm'),
      romMove('Hyperextension', '0–40°', 'Firm'),
      romMove('Abduction', '0–10/20°', 'Firm'),
    ],
    'MTP (Big toe)': [
      romMove('Flexion', '0–45°', 'Firm'),
      romMove('Extension', '45°–0°', 'Firm'),
      romMove('Hyperextension', '0–70°', 'Firm'),
      romMove('Abduction', '0–10/20°', 'Firm'),
    ],
    'DIP (Big Toe)': [
      romMove('Flexion', '0–90°', 'Soft/Firm'),
      romMove('Extension', '90°–0°', 'Bony'),
      romMove('Hyperextension', '0–5°', 'Bony'),
    ],
    'PIP (LE)': [
      romMove('Flexion', '0–35°', 'Soft/Firm'),
      romMove('Extension', '35°–0°', 'Bony'),
    ],
    'DIP (LE)': [
      romMove('Flexion', '0–60°', 'Firm'),
      romMove('Extension', '60°–0°', 'Bony'),
    ],
  },
  TMJ: {
    TMJ: [
      romMove('Depression–Elevation', '35–55 mm', 'Firm', { hasSide: false, unit: 'mm' }),
      romMove('Protrusion', '6–9 mm or 3–10 mm', 'Firm', { hasSide: false, unit: 'mm' }),
      romMove('Retrusion', '3 mm', 'Firm', { hasSide: false, unit: 'mm' }),
      romMove('Lateral Excursion', '10–12 (15) mm', 'Firm', { unit: 'mm' }),
    ],
  },
  Cervical: {
    'Cervical Spine': [
      romMove('Flexion', '0–45°', 'Firm', { hasSide: false }),
      romMove('Extension', '45°–0°', 'Firm', { hasSide: false }),
      romMove('Hyperextension', '0–45°', 'Firm', { hasSide: false }),
      romMove('Lateral Flexion', '0–45°', 'Firm'),
      romMove('Rotation', '0–60°', 'Firm'),
    ],
  },
  Thoracolumbar: {
    'Thoracolumbar Spine': [
      romMove('Flexion', '0–80°', 'Firm', { hasSide: false }),
      romMove('Extension', '80°–0°', 'Firm', { hasSide: false }),
      romMove('Hyperextension', '0–25°', 'Firm', { hasSide: false }),
      romMove('Lateral Flexion', '0–35°', 'Firm'),
      romMove('Rotation', '0–45°', 'Firm'),
    ],
  },
};

export interface MmtMuscleGroupSpec {
  muscleGroup: string;
  requiresSide: boolean;
}

export const MMT_CATALOG: Record<BodyRegion, Record<string, MmtMuscleGroupSpec[]>> = {
  UE: {
    Scapular: [
      { muscleGroup: 'Scapular Elevators', requiresSide: true },
      { muscleGroup: 'Scapular Depressors', requiresSide: true },
      { muscleGroup: 'Scapular Protractors', requiresSide: true },
      { muscleGroup: 'Scapular Retractors', requiresSide: true },
      { muscleGroup: 'Scapular Upward Rotators', requiresSide: true },
    ],
    Shoulder: [
      { muscleGroup: 'Shoulder Flexors', requiresSide: true },
      { muscleGroup: 'Shoulder Extensors', requiresSide: true },
      { muscleGroup: 'Shoulder Abductors', requiresSide: true },
      { muscleGroup: 'Shoulder Horizontal Adductors', requiresSide: true },
      { muscleGroup: 'Shoulder Horizontal Abductors', requiresSide: true },
      { muscleGroup: 'Shoulder Internal Rotators', requiresSide: true },
      { muscleGroup: 'Shoulder External Rotators', requiresSide: true },
    ],
    'Elbow & Forearm': [
      { muscleGroup: 'Elbow Flexors', requiresSide: true },
      { muscleGroup: 'Elbow Extensors', requiresSide: true },
      { muscleGroup: 'Forearm Supinators', requiresSide: true },
      { muscleGroup: 'Forearm Pronators', requiresSide: true },
    ],
    'Wrist & Hand': [
      { muscleGroup: 'Wrist Flexors', requiresSide: true },
      { muscleGroup: 'Wrist Extensors', requiresSide: true },
      { muscleGroup: 'Radial Deviators', requiresSide: true },
      { muscleGroup: 'Ulnar Deviators', requiresSide: true },
      { muscleGroup: 'Finger Flexors', requiresSide: true },
      { muscleGroup: 'Finger Extensors', requiresSide: true },
      { muscleGroup: 'Thumb Abductors / Opponens', requiresSide: true },
    ],
  },
  LE: {
    Hip: [
      { muscleGroup: 'Hip Flexors', requiresSide: true },
      { muscleGroup: 'Hip Extensors', requiresSide: true },
      { muscleGroup: 'Hip Abductors', requiresSide: true },
      { muscleGroup: 'Hip Adductors', requiresSide: true },
      { muscleGroup: 'Hip Internal Rotators', requiresSide: true },
      { muscleGroup: 'Hip External Rotators', requiresSide: true },
    ],
    Knee: [
      { muscleGroup: 'Knee Flexors', requiresSide: true },
      { muscleGroup: 'Knee Extensors', requiresSide: true },
    ],
    'Ankle & Foot': [
      { muscleGroup: 'Ankle Dorsiflexors', requiresSide: true },
      { muscleGroup: 'Ankle Plantarflexors', requiresSide: true },
      { muscleGroup: 'Foot Invertors', requiresSide: true },
      { muscleGroup: 'Foot Evertors', requiresSide: true },
      { muscleGroup: 'Toe Flexors', requiresSide: true },
      { muscleGroup: 'Toe Extensors', requiresSide: true },
    ],
  },
  Cervical: {
    'Cervical Spine': [
      { muscleGroup: 'Cervical Flexors', requiresSide: false },
      { muscleGroup: 'Cervical Extensors', requiresSide: false },
      { muscleGroup: 'Cervical Lateral Flexors', requiresSide: true },
      { muscleGroup: 'Cervical Rotators', requiresSide: true },
    ],
  },
  Thoracic: {
    'Thoracic Spine': [
      { muscleGroup: 'Thoracic Flexors', requiresSide: false },
      { muscleGroup: 'Thoracic Extensors', requiresSide: false },
      { muscleGroup: 'Thoracic Lateral Flexors', requiresSide: true },
      { muscleGroup: 'Thoracic Rotators', requiresSide: true },
    ],
  },
  Lumbar: {
    'Lumbar Spine': [
      { muscleGroup: 'Lumbar Flexors', requiresSide: false },
      { muscleGroup: 'Lumbar Extensors', requiresSide: false },
      { muscleGroup: 'Lumbar Lateral Flexors', requiresSide: true },
      { muscleGroup: 'Lumbar Rotators', requiresSide: true },
    ],
  },
};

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

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(160),
  studentFacultyId: z.string().trim().max(40).optional().or(z.literal('')).nullable(),
  age: z.union([z.number().int().min(0).max(130), z.literal(''), z.null()]).optional(),
  birthday: z.string().trim().max(40).optional().or(z.literal('')).nullable(),
  contactNumber: z.string().trim().max(40).optional().or(z.literal('')).nullable(),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  avatarUrl: z.string().max(1_500_000).optional().or(z.literal('')).nullable(),
});
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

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
  chiefComplaint: z.object({ text: textValue, verbatim: textValue, notes: textValue }).default(() => ({ text: '', verbatim: '', notes: '' })),
  hpi: z.object({ text: textValue, onset: textValue, mechanism: textValue, location: textValue, duration: textValue, frequency: textValue, character: textValue, aggravating: textValue, relieving: textValue, nprs: z.union([z.number().min(0).max(10), z.literal(''), z.undefined()]), irritability: textValue, chronological: textValue, previousConsultations: textValue, previousTreatments: textValue, additional: textValue }).passthrough().default(() => ({
    text: '', onset: '', mechanism: '', location: '', duration: '', frequency: '', character: '',
    aggravating: '', relieving: '', nprs: undefined, irritability: '', chronological: '',
    previousConsultations: '', previousTreatments: '', additional: '',
  })),
  patientGoals: textValue, priorLevelFunction: textValue, currentLevelFunction: textValue,
  socialHistory: textValue, employmentStatus: textValue, generalHealthStatus: textValue,
  familyHealthHx: z
    .union([
      z.array(rowText).max(250),
      z.object({ text: textValue }).passthrough(),
      z.string().max(5000),
    ])
    .default(SEED_FAMILY_CONDITIONS.map((condition) => ({ condition, patient: '−', paternal: '−', maternal: '−' }))), familyHxSignificance: textValue,
  livingEnvironment: z.object({ residenceType: textValue, layout: textValue, stairs: textValue, accessibility: textValue, barriers: textValue, notes: textValue }).passthrough().default(() => ({
    residenceType: '', layout: '', stairs: '', accessibility: '', barriers: '', notes: '',
  })),
  socialHealthHabits: z.object({ smoking: textValue, alcohol: textValue, diet: textValue, physicalActivity: textValue, notes: textValue }).passthrough().default(() => ({
    smoking: '', alcohol: '', diet: '', physicalActivity: '', notes: '',
  })),
  medications: rowArray, pastMedicalSurgicalHistory: rowArray, otherAncillaryProcedures: rowArray,
}).passthrough();
export const objectiveContentSchema = z.object({
  systemsReview: z.object({ cardiovascularPulmonary: z.any().optional(), integumentary: z.any().optional(), musculoskeletal: z.any().optional(), neuromuscular: z.any().optional(), communication: textValue, affect: textValue, cognition: textValue, learningBarriers: textValue, learningStyle: textValue, educationNeeds: textValue }).passthrough().default(() => ({
    cardiovascularPulmonary: undefined, integumentary: undefined, musculoskeletal: undefined,
    neuromuscular: undefined, communication: '', affect: '', cognition: '',
    learningBarriers: '', learningStyle: '', educationNeeds: '',
  })),
  observation: z.object({ ambulatoryStatus: textValue, bodyType: textValue, posturalGaitDeviations: textValue, swelling: textValue, scarsWounds: textValue, atrophy: textValue, assistiveDevices: textValue, orthoses: textValue, notes: textValue }).passthrough().default(() => ({
    ambulatoryStatus: '', bodyType: '', posturalGaitDeviations: '', swelling: '',
    scarsWounds: '', atrophy: '', assistiveDevices: '', orthoses: '', notes: '',
  })),
  palpation: z.object({ temperature: textValue, spasm: textValue, tenderness: textValue, edema: textValue, notes: textValue }).passthrough().default(() => ({
    temperature: '', spasm: '', tenderness: '', edema: '', notes: '',
  })),
  vitals: rowArray, rom: rowArray, romSignificance: textValue, mmt: rowArray, mmtSignificance: textValue, posturalAssessment: rowArray, posturalSignificance: textValue, specialTests: rowArray, painScaleAssessment: z.object({ scale: textValue, location: textValue, score: textValue, reference: textValue }).passthrough().default(() => ({
    scale: '', location: '', score: '', reference: '',
  })), outcomeMeasures: rowArray, expandedLibrary: z.record(z.string(), z.any()).optional(), significance: textValue,
}).passthrough();
const goalArray = rowArray.superRefine((rows, ctx) => {
  rows.forEach((row, index) => {
    const sessions = Number(row.sessions);
    if (row.horizon === 'STG' && sessions > 4) ctx.addIssue({ code: 'custom', path: [index, 'sessions'], message: 'STG must be within 4 sessions or fewer' });
    if (row.horizon === 'LTG' && sessions > 8) ctx.addIssue({ code: 'custom', path: [index, 'sessions'], message: 'LTG must be within 8 sessions or fewer' });
  });
});
export const assessmentContentSchema = z.object({ diagnosis: textValue, prognosis: textValue, impairments: rowArray, activityLimitations: rowArray, participationRestrictions: rowArray, goals: goalArray, impairmentGoals: goalArray, activityGoals: goalArray, participationGoals: goalArray }).passthrough();
export const planContentSchema = z.object({ frequency: textValue, duration: textValue, plannedSessions: z.union([z.number().int().min(1).max(999), z.literal(''), z.undefined()]), notes: textValue, interventions: rowArray, homeExerciseProgram: rowArray, education: rowArray, recommendations: rowArray }).passthrough();
export const SOAP_CONTENT_SCHEMAS = { SUBJECTIVE: subjectiveContentSchema, OBJECTIVE: objectiveContentSchema, ASSESSMENT: assessmentContentSchema, PLAN: planContentSchema } as const;
export type SubjectiveContent = z.infer<typeof subjectiveContentSchema>;
export type ObjectiveContent = z.infer<typeof objectiveContentSchema>;
export type AssessmentContent = z.infer<typeof assessmentContentSchema>;
export type PlanContent = z.infer<typeof planContentSchema>;
