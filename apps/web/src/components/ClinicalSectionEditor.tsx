import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from './Icons';
import {
  MMT_GRADES,
  MMT_GRADE_OPTIONS,
  SIDE_OPTIONS,
  SYSTEM_STATUS_OPTIONS,
  BP_SITE_OPTIONS,
  BP_METHOD_OPTIONS,
  BP_POSITION_OPTIONS,
  PR_SITE_OPTIONS,
  PR_METHOD_OPTIONS,
  PR_POSITION_OPTIONS,
  PR_REMARKS_OPTIONS,
  HR_METHOD_OPTIONS,
  HR_POSITION_OPTIONS,
  HR_REMARKS_OPTIONS,
  TEMP_SIDE_OPTIONS,
  TEMP_SITE_OPTIONS,
  TEMP_METHOD_OPTIONS,
  TEMP_POSITION_OPTIONS,
  SPO2_SITE_OPTIONS,
  SPO2_METHOD_OPTIONS,
  SPO2_POSITION_OPTIONS,
  SPO2_REMARKS_OPTIONS,
  RR_BREATHING_PATTERN_OPTIONS,
  RR_METHOD_OPTIONS,
  RR_POSITION_OPTIONS,
  RR_REMARKS_OPTIONS,
  PALPATION_TEMPERATURE_OPTIONS,
  ROM_END_FEEL_OPTIONS,
  BODY_REGIONS,
  BodyRegion,
  ROM_BODY_REGIONS,
  RomBodyRegion,
  ROM_CATALOG,
  MMT_CATALOG,
  EXPANDED_LIBRARY,
  SEED_FAMILY_CONDITIONS,
} from '@apex/shared';

type Props = { section: string; value: any; onChange: (value: any) => void };
type Col = {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'select' | 'textarea' | 'toggle';
  options?: string[];
  placeholder?: string;
  min?: number;
  max?: number;
  action?: ReactNode;
};
const empty = { SUBJECTIVE: {}, OBJECTIVE: {}, ASSESSMENT: {}, PLAN: {} } as Record<string, any>;

const VITAL_ORDER = ['BP', 'PR', 'RR', 'HR', 'Temperature', 'SpO₂'] as const;
const OBSERVATION_STATUS_OPTIONS = ['(+)', '(−)', 'Not assessed'] as const;
type OutcomeMeasureFile = { name: string; url: string };
type OutcomeMeasureFolder = { name: string; files: readonly OutcomeMeasureFile[] };
type OutcomeMeasurePerson = { name: string; folders: readonly OutcomeMeasureFolder[] };

export function classifyGestationalAge(weeks: number, days: number) {
  if (!weeks && !days) return { totalDays: '', classification: '' };
  const totalDays = weeks * 7 + days;
  const classification =
    totalDays < 259
      ? 'Preterm'
      : totalDays < 273
        ? 'Early Term'
        : totalDays < 287
          ? 'Full Term'
          : totalDays < 294
            ? 'Late Term'
            : 'Postterm';
  return { totalDays, classification };
}

const pdf = (person: string, folder: string, name: string) =>
  `/outcome-measures/${person}/${folder}/${name}`;

const OUTCOME_MEASURE_PERSONS: readonly OutcomeMeasurePerson[] = [
  {
    name: 'Person 1',
    folders: [
      {
        name: '5 Times Sit to Stand Test (5XSTS)',
        files: [
          { name: 'NOTES. pdf', url: pdf('Person 1', '5 Times Sit to Stand Test (5XSTS)', 'NOTES. pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', '5 Times Sit to Stand Test (5XSTS)', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: '6 Minute Walk Test (6MWT)',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', '6 Minute Walk Test (6MWT)', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', '6 Minute Walk Test (6MWT)', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: '30-Second Chair Stand',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', '30-Second Chair Stand', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', '30-Second Chair Stand', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: 'Asia Scale',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', 'Asia Scale', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', 'Asia Scale', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: 'Barthel Index of Activities of Daily Living',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', 'Barthel Index of Activities of Daily Living', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', 'Barthel Index of Activities of Daily Living', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: 'Berg Balance Scale',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', 'Berg Balance Scale', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', 'Berg Balance Scale', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: 'Clinical Frailty Scale',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', 'Clinical Frailty Scale', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', 'Clinical Frailty Scale', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: 'Disabilities of the Arm, Shoulder, and Hand (DASH)',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', 'Disabilities of the Arm, Shoulder, and Hand (DASH)', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', 'Disabilities of the Arm, Shoulder, and Hand (DASH)', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: 'Expanded Disability Status Scale (EDSS)',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', 'Expanded Disability Status Scale (EDSS)', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', 'Expanded Disability Status Scale (EDSS)', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: 'Facial Disability Index',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', 'Facial Disability Index', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', 'Facial Disability Index', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: 'Fear Avoidance Belief Questionnaire (FABQ)',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', 'Fear Avoidance Belief Questionnaire (FABQ)', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', 'Fear Avoidance Belief Questionnaire (FABQ)', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: 'Foot and Ankle Ability Measure (FAAM)',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', 'Foot and Ankle Ability Measure (FAAM)', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', 'Foot and Ankle Ability Measure (FAAM)', 'ORIGINAL.pdf') },
        ],
      },
      {
        name: 'Fugl-Meyer Assessment UE and LE',
        files: [
          { name: 'NOTES.pdf', url: pdf('Person 1', 'Fugl-Meyer Assessment UE and LE', 'NOTES.pdf') },
          { name: 'ORIGINAL.pdf', url: pdf('Person 1', 'Fugl-Meyer Assessment UE and LE', 'ORIGINAL.pdf') },
        ],
      },
    ],
  },
  {
    name: 'Person 2',
    folders: [
      {
        name: 'Functional Gait Assessment (FGA)',
        files: [
          { name: 'CLEAN FGA.pdf', url: pdf('Person 2', 'Functional Gait Assessment (FGA)', 'CLEAN FGA.pdf') },
          { name: 'Functional Gait Assessment.pdf', url: pdf('Person 2', 'Functional Gait Assessment (FGA)', 'Functional Gait Assessment.pdf') },
        ],
      },
      {
        name: 'Functional Independence Measure (FIM)',
        files: [
          { name: 'CLEAN FIM.pdf', url: pdf('Person 2', 'Functional Independence Measure (FIM)', 'CLEAN FIM.pdf') },
          { name: 'Functional Independence Measure .pdf', url: pdf('Person 2', 'Functional Independence Measure (FIM)', 'Functional Independence Measure .pdf') },
        ],
      },
      { name: 'Functional Reach Test', files: [] },
      {
        name: 'Gross Motor Function Measure (GMFM)',
        files: [
          { name: 'CLEAN GMFM.pdf', url: pdf('Person 2', 'Gross Motor Function Measure (GMFM)', 'CLEAN GMFM.pdf') },
          { name: 'Gross Motor Function Measure.pdf', url: pdf('Person 2', 'Gross Motor Function Measure (GMFM)', 'Gross Motor Function Measure.pdf') },
        ],
      },
      { name: 'Hoehn Yahr Classification of Disability', files: [] },
      { name: 'House Brackmann Scale', files: [] },
      { name: 'Katz Index of Independence in ADL', files: [] },
      { name: 'Knee Injury and Osteoarthritis Outcome Score (KOOS)', files: [] },
      { name: 'Lawton IADL', files: [] },
      { name: 'Lower Extremity Functional Scale (LEFS)', files: [] },
      { name: 'McGill Pain Questionnaire (MGQ)', files: [] },
      { name: 'Mini Cog', files: [] },
      { name: 'Mini Mental State Examination (MMSE)', files: [] },
    ],
  },
  {
    name: 'Person 3',
    folders: [
      {
        name: 'Modified Ashworth Scale (MAS)',
        files: [
          { name: 'Modified Ashworth Scale Marked.pdf', url: pdf('Person 3', 'Modified Ashworth Scale (MAS)', 'Modified Ashworth Scale Marked.pdf') },
          { name: 'Modified Ashworth Scale.pdf', url: pdf('Person 3', 'Modified Ashworth Scale (MAS)', 'Modified Ashworth Scale.pdf') },
        ],
      },
      {
        name: 'Modified Fatigue Impact Scale (MFIS)',
        files: [
          { name: 'Modified Fatigue Impact Scale (MFIS) Marked.pdf', url: pdf('Person 3', 'Modified Fatigue Impact Scale (MFIS)', 'Modified Fatigue Impact Scale (MFIS) Marked.pdf') },
          { name: 'Modified Fatigue Impact Scale (MFIS).pdf', url: pdf('Person 3', 'Modified Fatigue Impact Scale (MFIS)', 'Modified Fatigue Impact Scale (MFIS).pdf') },
        ],
      },
      {
        name: 'Modified Oswestry Disability Index (MODI)',
        files: [
          { name: 'Modified Oswestry Disability Index (MODI) Marked.pdf', url: pdf('Person 3', 'Modified Oswestry Disability Index (MODI)', 'Modified Oswestry Disability Index (MODI) Marked.pdf') },
          { name: 'Modified Oswestry Disability Index (MODI).pdf', url: pdf('Person 3', 'Modified Oswestry Disability Index (MODI)', 'Modified Oswestry Disability Index (MODI).pdf') },
        ],
      },
      {
        name: 'Neck Disability Index (NDI)',
        files: [
          { name: 'Neck Disability Index (NDI) Marked.pdf', url: pdf('Person 3', 'Neck Disability Index (NDI)', 'Neck Disability Index (NDI) Marked.pdf') },
          { name: 'Neck Disability Index (NDI).pdf', url: pdf('Person 3', 'Neck Disability Index (NDI)', 'Neck Disability Index (NDI).pdf') },
        ],
      },
      {
        name: 'Numeric Pain Scale (NPS)',
        files: [
          { name: 'Numeric Pain Scale (NPS) Marked.pdf', url: pdf('Person 3', 'Numeric Pain Scale (NPS)', 'Numeric Pain Scale (NPS) Marked.pdf') },
          { name: 'Numeric Pain Scale (NPS).pdf', url: pdf('Person 3', 'Numeric Pain Scale (NPS)', 'Numeric Pain Scale (NPS).pdf') },
        ],
      },
      {
        name: 'Pain Catastrophizing Scale (PCS)',
        files: [
          { name: 'Pain Catastrophizing Scale (PCS) Marked.pdf', url: pdf('Person 3', 'Pain Catastrophizing Scale (PCS)', 'Pain Catastrophizing Scale (PCS) Marked.pdf') },
          { name: 'Pain Catastrophizing Scale (PCS).pdf', url: pdf('Person 3', 'Pain Catastrophizing Scale (PCS)', 'Pain Catastrophizing Scale (PCS).pdf') },
        ],
      },
      {
        name: 'Pediatrics Quality of Life Inventory ( PedsQL)',
        files: [
          { name: 'Pediatric Quality of Life Inventory (PedsQL) Marked.pdf', url: pdf('Person 3', 'Pediatrics Quality of Life Inventory ( PedsQL)', 'Pediatric Quality of Life Inventory (PedsQL) Marked.pdf') },
          { name: 'Pediatric Quality of Life Inventory (PedsQL).pdf', url: pdf('Person 3', 'Pediatrics Quality of Life Inventory ( PedsQL)', 'Pediatric Quality of Life Inventory (PedsQL).pdf') },
        ],
      },
      {
        name: 'Quebec Back Pain Disability Scale (QBPDS)',
        files: [
          { name: 'Quebec Back Pain Disability Scale (QBPDS) Marked.pdf', url: pdf('Person 3', 'Quebec Back Pain Disability Scale (QBPDS)', 'Quebec Back Pain Disability Scale (QBPDS) Marked.pdf') },
          { name: 'Quebec Back Pain Disability Scale (QBPDS).pdf', url: pdf('Person 3', 'Quebec Back Pain Disability Scale (QBPDS)', 'Quebec Back Pain Disability Scale (QBPDS).pdf') },
        ],
      },
      {
        name: 'Quick DASH',
        files: [
          { name: 'Quick DASH Marked.pdf', url: pdf('Person 3', 'Quick DASH', 'Quick DASH Marked.pdf') },
          { name: 'Quick DASH.pdf', url: pdf('Person 3', 'Quick DASH', 'Quick DASH.pdf') },
        ],
      },
      {
        name: 'Ranchos Los Amigos Gait',
        files: [
          { name: 'Ranchos Los Amigos Gait Marked.pdf', url: pdf('Person 3', 'Ranchos Los Amigos Gait', 'Ranchos Los Amigos Gait Marked.pdf') },
          { name: 'Ranchos Los Amigos Gait.pdf', url: pdf('Person 3', 'Ranchos Los Amigos Gait', 'Ranchos Los Amigos Gait.pdf') },
        ],
      },
      {
        name: 'Ranchos Los Amigos Level of Cognitive Functioning Scale (LCFS)',
        files: [
          { name: 'Ranchos Los Amigos Level of Cognitive Functioning Scale (LCFS) Marked.pdf', url: pdf('Person 3', 'Ranchos Los Amigos Level of Cognitive Functioning Scale (LCFS)', 'Ranchos Los Amigos Level of Cognitive Functioning Scale (LCFS) Marked.pdf') },
          { name: 'Ranchos Los Amigos Level of Cognitive Functioning Scale (LCFS).pdf', url: pdf('Person 3', 'Ranchos Los Amigos Level of Cognitive Functioning Scale (LCFS)', 'Ranchos Los Amigos Level of Cognitive Functioning Scale (LCFS).pdf') },
        ],
      },
    ],
  },
  {
    name: 'Person 4',
    folders: [{ name: 'Western Ontario and McMaster', files: [] }],
  },
];

function parseRomEndpoints(raw: unknown): number[] | undefined {
  const text = String(raw ?? '').trim();
  if (!text || /\bmm\b/i.test(text)) return undefined;
  const values = text.replace(/[–—−]/g, '-').match(/\d+(?:\.\d+)?/g);
  if (!values || (values.length !== 1 && values.length !== 2)) return undefined;
  return values.map(Number);
}

function calcRomDiff(normalRaw: unknown, measuredRaw: unknown): string {
  const normal = parseRomEndpoints(normalRaw);
  const measured = parseRomEndpoints(measuredRaw);
  if (!normal || !measured || normal.length !== measured.length) return '';
  const difference = Math.max(...normal.map((value, index) => Math.abs(value - measured[index])));
  return `${Number(difference.toFixed(1))}°`;
}

function isOtherOption(val: string) {
  return val === 'Other' || val === 'Other: Specify' || val === 'Others: Specify';
}

function OutcomeMeasureFilesPanel({
  folder,
  onClose,
}: {
  folder: OutcomeMeasureFolder;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-apex-navy/70 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="outcome-measure-files-heading"
        className="max-h-[88vh] w-full max-w-2xl overflow-hidden rounded-[2rem] bg-slate-950 shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h3 id="outcome-measure-files-heading" className="font-display text-xl font-semibold text-white">
              {folder.name}
            </h3>
            <p className="mt-1 text-[9px] text-slate-400">Files inside this folder</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${folder.name} files`}
            className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" />
          </button>
        </header>
        <div className="max-h-[70vh] overflow-y-auto p-3 sm:p-5">
          <div className="mb-2 hidden grid-cols-[minmax(0,1fr)_170px_110px] gap-4 px-3 text-[9px] font-bold uppercase tracking-wider text-slate-500 sm:grid">
            <span>Name</span>
            <span>Date modified</span>
            <span>Type</span>
          </div>
          <div className="space-y-1">
            {folder.files.map(({ name, url }) => (
              <button
                type="button"
                key={name}
                aria-label={`Open ${name}`}
                onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
                className="grid w-full gap-2 rounded-xl px-3 py-3 text-left text-[11px] text-slate-200 transition hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apex-teal sm:grid-cols-[minmax(0,1fr)_170px_110px] sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon name="file" size={18} className="shrink-0 text-sky-400" />
                  <span className="truncate font-medium">{name}</span>
                </div>
                <time className="text-[10px] text-slate-400 sm:text-[11px]">12/11/2026 1:27 AM</time>
                <span className="text-[10px] text-slate-400 sm:text-[11px]">PDF file</span>
              </button>
            ))}
            {!folder.files.length && (
              <div className="rounded-xl border border-white/10 px-4 py-8 text-center text-[11px] text-slate-400">
                No PDF files in this folder.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function OutcomeMeasurePersonPanel({
  person,
  onClose,
}: {
  person: OutcomeMeasurePerson;
  onClose: () => void;
}) {
  const [selectedFolder, setSelectedFolder] = useState<OutcomeMeasureFolder | null>(null);

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-apex-navy/70 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="outcome-measure-person-heading"
        className="max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-[2rem] bg-slate-950 shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h3 id="outcome-measure-person-heading" className="font-display text-xl font-semibold text-white">
              {person.name}
            </h3>
            <p className="mt-1 text-[9px] text-slate-400">Outcome measure folders</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${person.name} folders`}
            className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" />
          </button>
        </header>
        <div className="max-h-[70vh] overflow-y-auto p-3 sm:p-5">
          <div className="mb-2 hidden grid-cols-[minmax(0,1fr)_170px_110px] gap-4 px-3 text-[9px] font-bold uppercase tracking-wider text-slate-500 sm:grid">
            <span>Name</span>
            <span>Date modified</span>
            <span>Type</span>
          </div>
          <div className="space-y-1">
            {person.folders.map((folder) => (
              <button
                type="button"
                key={folder.name}
                aria-label={`Open ${folder.name}`}
                onClick={() => setSelectedFolder(folder)}
                className="grid w-full gap-2 rounded-xl px-3 py-3 text-left text-[11px] text-slate-200 transition hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apex-teal sm:grid-cols-[minmax(0,1fr)_170px_110px] sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon name="folder" size={18} className="shrink-0 text-amber-400" />
                  <span className="truncate font-medium">{folder.name}</span>
                </div>
                <time className="text-[10px] text-slate-400 sm:text-[11px]">12/11/2026 1:27 AM</time>
                <span className="text-[10px] text-slate-400 sm:text-[11px]">File folder</span>
              </button>
            ))}
          </div>
        </div>
      </section>
      {selectedFolder && (
        <OutcomeMeasureFilesPanel folder={selectedFolder} onClose={() => setSelectedFolder(null)} />
      )}
    </div>
  );
}

function OutcomeMeasureLibraryPanel({ onClose }: { onClose: () => void }) {
  const [selectedPerson, setSelectedPerson] = useState<OutcomeMeasurePerson | null>(null);

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center bg-apex-navy/65 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="outcome-measure-library-heading"
        className="max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-[2rem] bg-slate-950 shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h3 id="outcome-measure-library-heading" className="font-display text-xl font-semibold text-white">
              Assessment Tools / Outcome Measures
            </h3>
            <p className="mt-1 text-[9px] text-slate-400">Uploaded outcome-measure folders</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close outcome measure folders"
            className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" />
          </button>
        </header>
        <div className="max-h-[70vh] overflow-y-auto p-3 sm:p-5">
          <div className="space-y-1">
            {OUTCOME_MEASURE_PERSONS.map((person) => (
              <button
                type="button"
                key={person.name}
                aria-label={`Open ${person.name}`}
                onClick={() => setSelectedPerson(person)}
                className="grid w-full gap-2 rounded-xl px-3 py-3 text-left text-[11px] text-slate-200 transition hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apex-teal sm:grid-cols-[minmax(0,1fr)_170px_110px] sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon name="folder" size={18} className="shrink-0 text-amber-400" />
                  <span className="truncate font-medium">{person.name}</span>
                </div>
                <time className="text-[10px] text-slate-400 sm:text-[11px]">12/11/2026 1:27 AM</time>
                <span className="text-[10px] text-slate-400 sm:text-[11px]">File folder</span>
              </button>
            ))}
          </div>
        </div>
      </section>
      {selectedPerson && (
        <OutcomeMeasurePersonPanel person={selectedPerson} onClose={() => setSelectedPerson(null)} />
      )}
    </div>
  );
}

export function classifyBmi(bmi: number): { label: string; range: string } | null {
  if (!Number.isFinite(bmi) || bmi <= 0) return null;
  if (bmi < 16) return { label: 'Underweight — Severe thinness', range: '<16.0' };
  if (bmi < 17) return { label: 'Underweight — Moderate thinness', range: '16.0–<17.0' };
  if (bmi < 18.5) return { label: 'Underweight — Mild thinness', range: '17.0–<18.5' };
  if (bmi < 25) return { label: 'Normal', range: '18.5–<25.0' };
  if (bmi < 30) return { label: 'Overweight', range: '25.0–<30.0' };
  if (bmi < 35) return { label: 'Obese, Class I', range: '30.0–<35.0' };
  if (bmi < 40) return { label: 'Obese, Class II', range: '35.0–<40.0' };
  return { label: 'Obese, Class III', range: '≥40.0' };
}

function SelectWithSpecify({
  label,
  value,
  specifyValue,
  options,
  onChange,
  onSpecifyChange,
}: {
  label: string;
  value: string;
  specifyValue?: string;
  options: readonly string[];
  onChange: (val: string) => void;
  onSpecifyChange: (val: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block">
        <span className="apex-label">{label}</span>
        <select className="apex-input" value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select…</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </label>
      {isOtherOption(value) && (
        <input
          className="apex-input"
          placeholder={`Specify ${label.toLowerCase()}…`}
          value={specifyValue ?? ''}
          onChange={(e) => onSpecifyChange(e.target.value)}
        />
      )}
    </div>
  );
}

function UnitNumberInput({
  label,
  unit,
  value,
  onChange,
}: {
  label: string;
  unit: string;
  value: string | number;
  onChange: (val: string) => void;
}) {
  return (
    <label className="block">
      <span className="apex-label">{label}</span>
      <div className="relative">
        <input
          type="number"
          step="any"
          min={0}
          className="apex-input vital-value-input pr-12"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
          {unit}
        </span>
      </div>
    </label>
  );
}

function PlusMinusToggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-apex-navy">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-apex-navy">{label}</span>
        <div className="inline-flex rounded-full border border-slate-200 bg-white p-0.5">
          {OBSERVATION_STATUS_OPTIONS.map((opt) => {
            const active = value === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onChange(active ? '' : opt)}
                className={`rounded-full px-3 py-1 text-[10px] font-bold transition ${
                  active
                    ? opt === '(+)'
                      ? 'bg-apex-navy text-white'
                      : opt === '(−)'
                        ? 'bg-apex-teal text-white'
                        : 'bg-slate-500 text-white'
                    : 'text-slate-500 hover:text-apex-navy'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ClinicalSectionEditor({ section, value, onChange }: Props) {
  const v = { ...empty[section], ...value };
  const set = (key: string, val: any) => onChange({ ...v, [key]: val });

  // ROM cascading builder state
  const [romRegion, setRomRegion] = useState<RomBodyRegion>('UE');
  const romJoints = Object.keys(ROM_CATALOG[romRegion]);
  const [romJoint, setRomJoint] = useState<string>(romJoints[0]);
  const romMovements = ROM_CATALOG[romRegion][romJoint] ?? ROM_CATALOG[romRegion][romJoints[0]] ?? [];
  const [romMovement, setRomMovement] = useState<string>(romMovements[0]?.movement ?? '');
  const [romSide, setRomSide] = useState<string>('Right');
  const [romArom, setRomArom] = useState<string>('');
  const [romProm, setRomProm] = useState<string>('');
  const [romNormal, setRomNormal] = useState<string>(romMovements[0]?.normal ?? '');
  const [romEndFeel, setRomEndFeel] = useState<string>('');
  const [romEndFeelSpec, setRomEndFeelSpec] = useState<string>('');

  // MMT cascading builder state
  const [mmtRegion, setMmtRegion] = useState<BodyRegion>('UE');
  const mmtJoints = Object.keys(MMT_CATALOG[mmtRegion]);
  const [mmtJoint, setMmtJoint] = useState<string>(mmtJoints[0]);
  const mmtMuscles = MMT_CATALOG[mmtRegion][mmtJoint] ?? MMT_CATALOG[mmtRegion][mmtJoints[0]] ?? [];
  const [mmtMuscle, setMmtMuscle] = useState<string>(mmtMuscles[0]?.muscleGroup ?? '');
  const [mmtSide, setMmtSide] = useState<string>('Right');
  const [mmtGrade, setMmtGrade] = useState<string>('5/5');
  const [outcomeLibraryOpen, setOutcomeLibraryOpen] = useState(false);
  const [goalPortion, setGoalPortion] = useState<'patientGoals' | 'informantGoals' | 'familyGoals'>('patientGoals');
  const [developmentalTab, setDevelopmentalTab] = useState<'grossMotor' | 'fineMotor' | 'language' | 'socialSkills'>('grossMotor');
  const [developmentalMilestoneDraft, setDevelopmentalMilestoneDraft] = useState('');

  useEffect(() => {
    const joints = Object.keys(ROM_CATALOG[romRegion]);
    const nextJoint = joints[0];
    setRomJoint(nextJoint);
    const firstMove = ROM_CATALOG[romRegion][nextJoint]?.[0];
    setRomMovement(firstMove?.movement ?? '');
    setRomNormal(firstMove?.normal ?? '');
    setRomEndFeel('');
  }, [romRegion]);

  useEffect(() => {
    const firstMove = ROM_CATALOG[romRegion]?.[romJoint]?.[0];
    if (firstMove) {
      setRomMovement(firstMove.movement);
      setRomNormal(firstMove.normal);
      setRomEndFeel('');
    }
  }, [romJoint, romRegion]);

  useEffect(() => {
    const spec = ROM_CATALOG[romRegion]?.[romJoint]?.find((m) => m.movement === romMovement);
    if (spec) {
      setRomNormal(spec.normal);
      setRomEndFeel('');
    }
  }, [romMovement, romJoint, romRegion]);

  useEffect(() => {
    const joints = Object.keys(MMT_CATALOG[mmtRegion]);
    const nextJoint = joints[0];
    setMmtJoint(nextJoint);
    setMmtMuscle(MMT_CATALOG[mmtRegion][nextJoint]?.[0]?.muscleGroup ?? '');
  }, [mmtRegion]);

  useEffect(() => {
    const firstMuscle = MMT_CATALOG[mmtRegion]?.[mmtJoint]?.[0];
    if (firstMuscle) setMmtMuscle(firstMuscle.muscleGroup);
  }, [mmtJoint, mmtRegion]);

  const group = (title: string, children: any, sub?: string, action?: ReactNode, blueTitle = false) => (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 text-apex-navy sm:p-5">
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <h4
            className={
              blueTitle
                ? 'rounded-xl bg-apex-blue px-3 py-2 text-xs font-bold text-white'
                : 'text-xs font-bold text-apex-navy'
            }
          >
            {title}
          </h4>
          {action}
        </div>
        {sub && <p className="mt-1 text-[9px] leading-4 text-slate-500">{sub}</p>}
      </div>
      {children}
    </section>
  );

  const field = (
    key: string,
    label: string,
    opts: { type?: string; placeholder?: string; rows?: number; options?: string[]; min?: number; max?: number; required?: boolean; hideLabel?: boolean } = {}
  ) => (
    <label className="block" key={key}>
      {!opts.hideLabel && (
        <span className="apex-label">
          {label}
          {opts.required ? ' *' : ''}
        </span>
      )}
      {opts.options ? (
        <select className="apex-input" value={v[key] ?? ''} onChange={(e) => set(key, e.target.value)}>
          <option value="">Select…</option>
          {opts.options.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      ) : opts.rows ? (
        <textarea
          rows={opts.rows}
          className="apex-input resize-y"
          value={v[key] ?? ''}
          placeholder={opts.placeholder ?? 'Enter clinical findings'}
          onChange={(e) => set(key, e.target.value)}
        />
      ) : (
        <input
          className="apex-input"
          type={opts.type ?? 'text'}
          min={opts.min}
          max={opts.max}
          value={v[key] ?? ''}
          placeholder={opts.placeholder ?? ''}
          onChange={(e) => set(key, opts.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)}
        />
      )}
    </label>
  );

  const objectFields = (root: string, items: [string, string, any?][], columns = 2) => {
    const obj = v[root] ?? {};
    const update = (k: string, val: any) => {
      const next = { ...obj, [k]: val };
      if (root === 'systemsReview' && (k === 'heightCm' || k === 'weightKg')) {
        const h = Number(next.heightCm) || 0,
          w = Number(next.weightKg) || 0;
        next.bmi = h && w ? Number((w / (h / 100) ** 2).toFixed(2)) : '';
      }
      if (root === 'perinatalHistory' && (k === 'aogWeeks' || k === 'aogDays')) {
        const weeks = Number(next.aogWeeks) || 0;
        const days = Number(next.aogDays) || 0;
        const gestationalAge = classifyGestationalAge(weeks, days);
        next.aogTotalDays = gestationalAge.totalDays || '';
        next.gestationalClassification = gestationalAge.classification;
      }
      set(root, next);
    };
    return (
      <div className={`grid gap-3 ${columns === 5 ? 'sm:grid-cols-5' : columns === 4 ? 'sm:grid-cols-4' : columns === 3 ? 'sm:grid-cols-3' : columns === 1 ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
        {items.map(([k, label, o]) => (
          <label key={k} className="block">
            {!o?.hideLabel && <span className="apex-label">{label}</span>}
            {o?.options ? (
              <select className="apex-input" value={obj[k] ?? ''} onChange={(e) => update(k, e.target.value)}>
                <option value="">Select…</option>
                {o.options.map((x: string) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            ) : o?.rows ? (
              <textarea rows={o.rows} className="apex-input" value={obj[k] ?? ''} onChange={(e) => update(k, e.target.value)} />
            ) : (
              <input
                className="apex-input"
                type={o?.type ?? 'text'}
                min={o?.min}
                max={o?.max}
                readOnly={o?.readOnly}
                value={obj[k] ?? ''}
                onChange={(e) =>
                  update(k, o?.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)
                }
              />
            )}
          </label>
        ))}
      </div>
    );
  };

  const updateObject = (root: string, key: string, value: any) =>
    set(root, { ...(v[root] ?? {}), [key]: value });

  const toggleControl = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    options: readonly string[] = ['(+)', '(−)', 'Unknown'],
  ) => (
    <div>
      <span className="apex-label">{label}</span>
      <div className="mt-1 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(value === option ? '' : option)}
            className={`grid min-h-8 min-w-8 place-items-center rounded-full px-3 text-[10px] font-bold transition ${
              value === option
                ? 'bg-apex-teal text-white'
                : 'border border-slate-200 text-slate-500 hover:border-apex-teal hover:text-apex-teal'
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );

  const checkboxControl = (
    label: string,
    options: readonly string[],
    selected: string[],
    onChange: (selected: string[]) => void,
  ) => (
    <div>
      <span className="apex-label">{label}</span>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {options.map((option) => {
          const active = selected.includes(option);
          return (
            <label key={option} className="flex items-center gap-2 text-[10px] text-slate-600">
              <input
                type="checkbox"
                checked={active}
                onChange={() =>
                  onChange(active ? selected.filter((item) => item !== option) : [...selected, option])
                }
              />
              {option}
            </label>
          );
        })}
      </div>
    </div>
  );

  const formatLegacyArray = (items: unknown[]): string =>
    items
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (!item || typeof item !== 'object') return '';
        const row = item as Record<string, unknown>;
        if ('condition' in row && ('patient' in row || 'paternal' in row || 'maternal' in row)) {
          const flags = [
            row.patient === '+' ? 'Patient: +' : null,
            row.paternal === '+' ? 'Paternal: +' : null,
            row.maternal === '+' ? 'Maternal: +' : null,
          ].filter(Boolean);
          const extra = typeof row.notes === 'string' ? row.notes.trim() : '';
          if (!flags.length && !extra) return '';
          const condition = String(row.condition ?? '').trim();
          return [condition, flags.length ? `(${flags.join(', ')})` : '', extra].filter(Boolean).join(' ');
        }
        return Object.entries(row)
          .filter(([k, val]) => k !== 'id' && val !== '' && val !== null && val !== undefined)
          .map(([, val]) => String(val))
          .join(' ');
      })
      .filter(Boolean)
      .join('\n');

  const paragraphField = (root: string, placeholder: string, rows = 5, legacyExtraKey?: string) => {
    const obj = v[root];
    const legacyExtra =
      legacyExtraKey && typeof v[legacyExtraKey] === 'string' ? v[legacyExtraKey].trim() : '';
    let value = '';
    if (typeof obj === 'string') {
      value = obj;
    } else if (Array.isArray(obj)) {
      value = [formatLegacyArray(obj), legacyExtra].filter(Boolean).join('\n');
    } else if (obj && typeof obj === 'object') {
      if (typeof obj.text === 'string') {
        value = obj.text;
      } else {
        value = Object.values(obj)
          .filter((value) => value !== '' && value !== null && value !== undefined)
          .join(' ');
      }
    } else if (legacyExtra) {
      value = legacyExtra;
    }
    return (
      <textarea
        rows={rows}
        className="apex-input resize-y"
        value={value}
        placeholder={placeholder}
        onChange={(e) => set(root, { text: e.target.value })}
      />
    );
  };

  const table = (key: string, title: string, cols: Col[], sub?: string, seed?: any[], root?: string) => {
    const container = root ? v[root] ?? {} : v;
    let rows: any[] = Array.isArray(container[key]) ? container[key] : [];
    if (!rows.length && seed) rows = seed;
    const update = (i: number, k: string, val: any) => {
      const next = [...rows];
      next[i] = { ...next[i], [k]: val };
      if (root) set(root, { ...container, [key]: next });
      else set(key, next);
    };
    const replaceRows = (next: any[]) => {
      if (root) set(root, { ...container, [key]: next });
      else set(key, next);
    };
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 text-apex-navy">
        <div className="flex items-center justify-between bg-slate-50 px-3 py-2.5">
          <div>
            <span className="text-[10px] font-bold text-apex-navy">{title}</span>
            {sub && <p className="text-[8px] text-slate-500">{sub}</p>}
          </div>
          <button
            type="button"
            onClick={() => replaceRows([...rows, Object.fromEntries(cols.map((c) => [c.key, '']))])}
            className="apex-btn-ghost px-3 py-1.5 text-[9px]"
          >
            <Icon name="plus" size={12} />
            Add row
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[550px] border-collapse text-left">
            <thead>
              <tr>
                {cols.map((c) => (
                  <th key={c.key} className="border-b border-slate-100 px-2.5 py-2 text-[8px] font-bold uppercase tracking-wide text-slate-500">
                    {c.label}
                  </th>
                ))}
                <th className="w-8 border-b border-slate-100" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.id ?? i} className="border-b border-slate-50 last:border-0">
                  {cols.map((c) => (
                    <td key={c.key} className="p-1.5">
                      {c.type === 'toggle' ? (
                        <div className="flex items-center justify-center gap-1">
                          {(c.options ?? ['(+)', '(−)']).map((option) => (
                            <button
                              key={option}
                              type="button"
                              aria-label={`${c.label}: ${option}`}
                              onClick={() => update(i, c.key, option)}
                              className={`grid h-7 w-7 place-items-center rounded-full text-[10px] font-bold transition ${
                                row[c.key] === option
                                  ? 'bg-apex-teal text-white'
                                  : 'border border-slate-200 text-slate-500 hover:border-apex-teal hover:text-apex-teal'
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      ) : c.type === 'select' ? (
                        <select
                          aria-label={c.label}
                          className="apex-input min-w-24 px-2 py-1.5 text-[10px]"
                          value={row[c.key] ?? ''}
                          onChange={(e) => update(i, c.key, e.target.value)}
                        >
                          <option value="">—</option>
                          {c.options?.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </select>
                      ) : (
                        <div className="relative">
                          <input
                            aria-label={c.label}
                            type={c.type ?? 'text'}
                            min={c.type === 'number' ? 0 : undefined}
                            className={`apex-input min-w-20 px-2 py-1.5 text-[10px] ${c.action ? 'pr-8' : ''}`}
                            placeholder={c.placeholder}
                            value={row[c.key] ?? ''}
                            onChange={(e) =>
                              update(i, c.key, c.type === 'number' && e.target.value !== '' ? Number(e.target.value) : e.target.value)
                            }
                          />
                          {c.action && (
                            <span className="absolute inset-y-0 right-1 flex items-center">{c.action}</span>
                          )}
                        </div>
                      )}
                    </td>
                  ))}
                  <td className="px-1">
                    <div className="flex items-center gap-0.5">
                      {i > 0 && (
                        <button
                          type="button"
                          aria-label="Move row up"
                          onClick={() => {
                            const next = [...rows];
                            [next[i - 1], next[i]] = [next[i], next[i - 1]];
                            replaceRows(next);
                          }}
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-apex-navy"
                        >
                          ↑
                        </button>
                      )}
                      {i < rows.length - 1 && (
                        <button
                          type="button"
                          aria-label="Move row down"
                          onClick={() => {
                            const next = [...rows];
                            [next[i], next[i + 1]] = [next[i + 1], next[i]];
                            replaceRows(next);
                          }}
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-apex-navy"
                        >
                          ↓
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Remove row"
                        onClick={() => replaceRows(rows.filter((_, j) => i !== j))}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Icon name="close" size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (section === 'SUBJECTIVE') {
    const maternalHistory = v.maternalHistory ?? {};
    const prenatalHistory = v.prenatalHistory ?? {};
    const perinatalHistory = v.perinatalHistory ?? {};
    const postnatalHistory = v.postnatalHistory ?? {};
    const nutritionalHistory = v.nutritionalHistory ?? {};
    const immunizationHistory = v.immunizationHistory ?? {};
    const developmentalMilestones = v.developmentalMilestones ?? {};
    const developmentalRows = Array.isArray(developmentalMilestones[developmentalTab])
      ? developmentalMilestones[developmentalTab]
      : [];
    const developmentalTabs = [
      ['grossMotor', 'S.19.1 · Gross Motor'],
      ['fineMotor', 'S.19.2 · Fine Motor'],
      ['language', 'S.19.3 · Language'],
      ['socialSkills', 'S.19.4 · Social Skills'],
    ] as const;

    return (
      <div className="space-y-4">
        {group(
          'S.1 · Chief Complaint',
          paragraphField('chiefComplaint', 'Enter clinical findings', 5)
        )}
        {group(
          'S.2 · History of Present Illness',
          paragraphField('hpi', 'Enter clinical findings', 5)
        )}
        {group(
          'S.3 · Patient’s Goal(s)',
          <div>
            <div className="mb-3 flex flex-wrap gap-2">
              {([
                ['patientGoals', 'Patient’s Goal'],
                ['informantGoals', 'Informant’s Goal'],
                ['familyGoals', 'Family’s Goal'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={goalPortion === key}
                  onClick={() => setGoalPortion(key)}
                  className={`rounded-full px-3 py-1.5 text-[10px] font-bold transition ${
                    goalPortion === key
                      ? 'bg-apex-teal text-white'
                      : 'border border-slate-200 text-slate-500 hover:border-apex-teal hover:text-apex-teal'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {field(
              goalPortion,
              goalPortion === 'patientGoals'
                ? 'Patient goals'
                : goalPortion === 'informantGoals'
                  ? 'Informant’s goals'
                  : 'Family’s goals',
              { rows: 3, hideLabel: true, placeholder: 'Enter clinical findings' },
            )}
          </div>,
        )}
        {group(
          'S.4 · Prior Level of Function',
          field('priorLevelFunction', 'Prior level of function', { rows: 3, hideLabel: true, placeholder: 'Enter clinical findings' })
        )}
        {group(
          'S.5 · Current Level of Function',
          field('currentLevelFunction', 'Current level of function', { rows: 3, hideLabel: true, placeholder: 'Enter clinical findings' })
        )}
        {group(
          'S.6 · Social History',
          field('socialHistory', 'Social history', { rows: 3, hideLabel: true, placeholder: 'Enter clinical findings' })
        )}
        {group(
          'S.7 · Employment Status',
          field('employmentStatus', 'Employment status', { rows: 3, hideLabel: true, placeholder: 'Enter clinical findings' })
        )}
        {group(
          'S.8 · General Health Status',
          field('generalHealthStatus', 'General health status', {
            rows: 2,
            hideLabel: true,
            placeholder: 'Enter clinical findings',
          })
        )}
        {group(
          'S.9 · Family Health History',
          <div>
            {table(
              'familyHealthHx',
              'Health conditions',
              [
                { key: 'condition', label: 'Condition', placeholder: 'Enter condition' },
                { key: 'patient', label: 'Patient', type: 'toggle', options: ['(+)', '(−)'] },
                { key: 'paternal', label: 'Paternal', type: 'toggle', options: ['(+)', '(−)'] },
                { key: 'maternal', label: 'Maternal', type: 'toggle', options: ['(+)', '(−)'] },
              ],
              '(+) Positive · (−) Negative',
              [
                ...SEED_FAMILY_CONDITIONS.map((condition) => ({
                  condition,
                  patient: '(−)',
                  paternal: '(−)',
                  maternal: '(−)',
                })),
                { condition: '', patient: '', paternal: '', maternal: '' },
              ],
            )}
            <div className="mt-3">
              {field('familyHxSignificance', 'Clinical significance', {
                rows: 3,
                placeholder: 'Enter clinical significance',
              })}
            </div>
          </div>,
        )}
        {group(
          'S.10 · Living Environment',
          <div className="space-y-4">
            {objectFields(
              'livingEnvironment',
              [
                ['residenceType', 'Type of residence', { options: ['House', 'Apartment', 'Condominium', 'Dormitory', 'Other'] }],
                ['numberStoreys', 'Number of storeys', { options: ['1', '2', '3', '4', '5+'] }],
                ['livingArrangement', 'Living arrangement', { options: ['Lives alone', 'Lives with family', 'Lives with caregiver', 'Institution', 'Other'] }],
                ['bedroomLocation', 'Bedroom location', { options: ['Ground floor', 'Second floor', 'Third floor or higher', 'Other'] }],
                ['livesWith', 'Lives with (please specify)'],
                ['primaryCaregiverSupport', 'Primary caregiver / support person'],
              ],
              3,
            )}
            {table(
              'mobilityDistances',
              'Household mobility distances',
              [
                { key: 'from', label: 'From', placeholder: 'From' },
                { key: 'to', label: 'To', placeholder: 'To' },
                { key: 'distance', label: 'Distance', type: 'number', min: 0 },
                { key: 'unit', label: 'Unit', type: 'select', options: ['Meters', 'Feet', 'Steps'] },
              ],
              undefined,
              [{ from: '', to: '', distance: '', unit: '' }],
              'livingEnvironment',
            )}
            {objectFields(
              'livingEnvironment',
              [
                ['environmentalBarriers', 'Environmental barriers / accessibility', { rows: 3 }],
                ['additionalNotes', 'Additional notes', { rows: 3 }],
              ],
              1,
            )}
          </div>,
        )}
        {group(
          'S.11 · Social / Health Habits',
          paragraphField('socialHealthHabits', 'Enter clinical findings', 5)
        )}
        {group(
          'S.12 · Medications',
          table('medications', 'Medication list', [
            { key: 'medication', label: 'Medication' },
            { key: 'dosage', label: 'Dosage' },
            { key: 'frequency', label: 'Frequency' },
            { key: 'indication', label: 'Indication' },
          ])
        )}
        {group(
          'S.13 · Past Medical / Surgical History',
          table('pastMedicalSurgicalHistory', 'History', [
            { key: 'procedureDiagnosis', label: 'Procedure / diagnosis' },
            { key: 'date', label: 'Date' },
            { key: 'remarksStatus', label: 'Remarks / status' },
          ])
        )}
        {group(
          'S.14 · Other Ancillary Procedures',
          table('otherAncillaryProcedures', 'Ancillary procedures', [
            { key: 'date', label: 'Date' },
            { key: 'testProcedure', label: 'Test / procedure' },
            { key: 'findings', label: 'Findings' },
          ])
        )}
        {group(
          'Pediatric Case',
          <div className="flex items-center justify-between gap-4 rounded-xl bg-apex-wash p-3 dark:bg-slate-800/70">
            <div>
              <p className="text-[11px] font-bold">Pediatric case</p>
              <p className="mt-1 text-[9px] text-slate-500">Enable S.15–S.19 pediatric history sections.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(v.pediatricCase)}
              onClick={() => set('pediatricCase', !v.pediatricCase)}
              className={`relative h-7 w-12 rounded-full transition ${
                v.pediatricCase ? 'bg-apex-teal' : 'bg-slate-300'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                  v.pediatricCase ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>,
        )}

        {v.pediatricCase && (
          <>
            {group(
              'S.15 · Maternal History',
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  {toggleControl('Diabetes mellitus', maternalHistory.diabetesMellitus ?? '', (value) =>
                    updateObject('maternalHistory', 'diabetesMellitus', value),
                  )}
                  {toggleControl('Hypertension', maternalHistory.hypertension ?? '', (value) =>
                    updateObject('maternalHistory', 'hypertension', value),
                  )}
                  {toggleControl('Smoking', maternalHistory.smoking ?? '', (value) =>
                    updateObject('maternalHistory', 'smoking', value),
                  )}
                  {toggleControl('Alcohol consumption', maternalHistory.alcoholConsumption ?? '', (value) =>
                    updateObject('maternalHistory', 'alcoholConsumption', value),
                  )}
                </div>
                {table(
                  'maternalConditions',
                  'Other maternal conditions',
                  [
                    { key: 'condition', label: 'Specify condition', placeholder: 'Specify condition' },
                    { key: 'status', label: 'Status', type: 'toggle', options: ['(+)', '(−)', 'Unknown'] },
                  ],
                  undefined,
                  [{ condition: '', status: '' }],
                  'maternalHistory',
                )}
                {objectFields(
                  'maternalHistory',
                  [
                    ['gtpalG', 'G (Gravida)', { type: 'number', min: 0 }],
                    ['gtpalT', 'T (Term)', { type: 'number', min: 0 }],
                    ['gtpalP', 'P (Preterm)', { type: 'number', min: 0 }],
                    ['gtpalA', 'A (Abortions / losses)', { type: 'number', min: 0 }],
                    ['gtpalL', 'L (Living)', { type: 'number', min: 0 }],
                  ],
                  5,
                )}
                {objectFields(
                  'maternalHistory',
                  [['notes', 'Maternal history notes', { rows: 3 }]],
                  1,
                )}
              </div>,
            )}

            {group(
              'S.16.1 · Prenatal History',
              <div className="space-y-4">
                {table(
                  'medicationsTaken',
                  'Medications taken by the mother',
                  [
                    { key: 'item', label: 'Medication', placeholder: 'Specify medication' },
                    { key: 'status', label: 'Status', type: 'toggle', options: ['(+)', '(−)', 'Unknown'] },
                  ],
                  undefined,
                  [{ item: '', status: '' }],
                  'prenatalHistory',
                )}
                {table(
                  'maternalIllnesses',
                  'Maternal illnesses during pregnancy',
                  [
                    { key: 'item', label: 'Illness', placeholder: 'Specify illness' },
                    { key: 'status', label: 'Status', type: 'toggle', options: ['(+)', '(−)', 'Unknown'] },
                  ],
                  undefined,
                  [{ item: '', status: '' }],
                  'prenatalHistory',
                )}
                {table(
                  'traumaAccidents',
                  'Trauma / accident',
                  [
                    { key: 'item', label: 'Trauma / accident', placeholder: 'Specify' },
                    { key: 'status', label: 'Status', type: 'toggle', options: ['(+)', '(−)', 'Unknown'] },
                  ],
                  undefined,
                  [{ item: '', status: '' }],
                  'prenatalHistory',
                )}
                {objectFields(
                  'prenatalHistory',
                  [
                    [
                      'maternalAttitude',
                      'Maternal attitude towards pregnancy',
                      { options: ['Positive', 'Neutral', 'Negative', 'Unknown'] },
                    ],
                  ],
                )}
                {toggleControl(
                  'Prenatal care',
                  prenatalHistory.prenatalCare ?? '',
                  (value) => updateObject('prenatalHistory', 'prenatalCare', value),
                  ['Received', 'Not received', 'Unknown'],
                )}
                {objectFields(
                  'prenatalHistory',
                  [['notes', 'Prenatal history notes', { rows: 3 }]],
                  1,
                )}
              </div>,
            )}

            {group(
              'S.16.2 · Perinatal History',
              <div className="space-y-4">
                {objectFields(
                  'perinatalHistory',
                  [
                    ['aogWeeks', 'Age of gestation · Weeks', { type: 'number', min: 0, max: 50 }],
                    ['aogDays', 'Age of gestation · Days', { type: 'number', min: 0, max: 6 }],
                    ['aogTotalDays', 'Converted total days', { type: 'number', readOnly: true }],
                    ['gestationalClassification', 'Gestational classification', { readOnly: true }],
                  ],
                  4,
                )}
                {objectFields(
                  'perinatalHistory',
                  [
                    [
                      'natureOfDelivery',
                      'Nature of delivery',
                      {
                        options: ['NSD', 'CS', 'Forceps-assisted', 'Vacuum-assisted', 'Others', 'Unknown'],
                      },
                    ],
                  ],
                )}
                {perinatalHistory.natureOfDelivery === 'Others' &&
                  field('perinatalNatureOther', 'Specify nature of delivery', {
                    placeholder: 'Specify',
                  })}
                {toggleControl(
                  'Presentation',
                  perinatalHistory.presentation ?? '',
                  (value) => updateObject('perinatalHistory', 'presentation', value),
                  ['Cephalic (Vertex)', 'Face', 'Breech', 'Others'],
                )}
                {perinatalHistory.presentation === 'Others' &&
                  field('perinatalPresentationOther', 'Specify presentation', {
                    placeholder: 'Specify',
                  })}
                {objectFields(
                  'perinatalHistory',
                  [
                    ['apgar1Minute', 'APGAR · 1 minute / 10', { type: 'number', min: 0, max: 10 }],
                    ['apgar5Minute', 'APGAR · 5 minutes / 10', { type: 'number', min: 0, max: 10 }],
                  ],
                )}
                {perinatalHistory.apgar10Minute === undefined ? (
                  <button
                    type="button"
                    onClick={() => updateObject('perinatalHistory', 'apgar10Minute', '')}
                    className="apex-btn-ghost px-3 py-2 text-[10px]"
                  >
                    + Add 10-minute APGAR score
                  </button>
                ) : (
                  objectFields(
                    'perinatalHistory',
                    [['apgar10Minute', 'APGAR · 10 minutes / 10', { type: 'number', min: 0, max: 10 }]],
                  )
                )}
                {objectFields(
                  'perinatalHistory',
                  [
                    ['placeOfDelivery', 'Place of delivery', { options: ['Hospital', 'Birthing Clinic', 'Home', 'Others', 'Unknown'] }],
                    ['birthAttendant', 'Birth attendant', { options: ['Physician', 'Midwife', 'Nurse', 'Others', 'Unknown'] }],
                    ['durationOfLabor', 'Duration of labor · hours', { type: 'number', min: 0 }],
                    ['birthWeight', 'Birth weight · grams', { type: 'number', min: 0 }],
                  ],
                )}
                {checkboxControl(
                  'Birth / neonatal complications',
                  [
                    'None reported',
                    'Decreased / abnormal movement',
                    'Cyanosis',
                    'Meconium staining',
                    'Meconium aspiration',
                    'Birth asphyxia',
                    'Neonatal jaundice',
                    'Neonatal seizures',
                    'NICU admission',
                    'Others',
                    'Unknown',
                  ],
                  perinatalHistory.complications ?? [],
                  (selected) => updateObject('perinatalHistory', 'complications', selected),
                )}
                {perinatalHistory.complications?.includes('Others') &&
                  table(
                    'otherComplications',
                    'Other complications',
                    [{ key: 'complication', label: 'Specify complication', placeholder: 'Specify complication' }],
                    undefined,
                    [{ complication: '' }],
                    'perinatalHistory',
                  )}
                {objectFields(
                  'perinatalHistory',
                  [['notes', 'Perinatal history notes', { rows: 3 }]],
                  1,
                )}
              </div>,
            )}

            {group(
              'S.16.3 · Postnatal History',
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  {toggleControl('Trauma / accident', postnatalHistory.traumaAccident ?? '', (value) =>
                    updateObject('postnatalHistory', 'traumaAccident', value),
                  )}
                  {toggleControl('Illnesses', postnatalHistory.illnesses ?? '', (value) =>
                    updateObject('postnatalHistory', 'illnesses', value),
                  )}
                  {toggleControl('Hospitalization', postnatalHistory.hospitalization ?? '', (value) =>
                    updateObject('postnatalHistory', 'hospitalization', value),
                  )}
                  {toggleControl('Medical intervention', postnatalHistory.medicalIntervention ?? '', (value) =>
                    updateObject('postnatalHistory', 'medicalIntervention', value),
                  )}
                  {toggleControl('Laboratory results', postnatalHistory.laboratoryResults ?? '', (value) =>
                    updateObject('postnatalHistory', 'laboratoryResults', value),
                  )}
                  {toggleControl('Other therapy / treatment received', postnatalHistory.otherTherapy ?? '', (value) =>
                    updateObject('postnatalHistory', 'otherTherapy', value),
                  )}
                </div>
                {objectFields(
                  'postnatalHistory',
                  [['notes', 'Postnatal history notes', { rows: 3 }]],
                  1,
                )}
              </div>,
            )}

            {group(
              'S.17 · Nutritional History',
              <div className="space-y-4">
                {toggleControl(
                  'Infant feeding history',
                  nutritionalHistory.infantFeedingHistory ?? '',
                  (value) => updateObject('nutritionalHistory', 'infantFeedingHistory', value),
                  ['Breastfed', 'Formula-fed', 'Mixed feeding'],
                )}
                {objectFields(
                  'nutritionalHistory',
                  [
                    ['liquidFood', 'Liquid food'],
                    ['semiSolidFood', 'Semi-solid food'],
                    ['solidFood', 'Solid food'],
                    ['feedingFrequency', 'Feeding frequency'],
                    ['feedingDifficulties', 'Feeding difficulties / dietary restrictions'],
                    ['notes', 'Nutritional history notes', { rows: 3 }],
                  ],
                  2,
                )}
              </div>,
            )}

            {group(
              'S.18 · Immunization History',
              objectFields(
                'immunizationHistory',
                [
                  ['status', 'Immunization status', { options: ['Complete for age', 'Incomplete', 'Unknown'] }],
                  ['source', 'Source of information', { options: ['Parent / caregiver', 'Health record', 'Medical facility', 'Other', 'Unknown'] }],
                  ['notes', 'Immunization notes', { rows: 3 }],
                ],
                1,
              ),
            )}

            {group(
              'S.19 · Developmental Milestones',
              <div className="space-y-4">
                {objectFields(
                  'developmentalMilestones',
                  [
                    ['chronologicalAge', 'Chronological age'],
                    ['correctedAge', 'Corrected age (if applicable)'],
                  ],
                )}
                <div className="flex flex-wrap gap-2">
                  {developmentalTabs.map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={developmentalTab === key}
                      onClick={() => setDevelopmentalTab(key)}
                      className={`rounded-full px-3 py-2 text-[10px] font-bold ${
                        developmentalTab === key
                          ? 'bg-apex-teal text-white'
                          : 'border border-slate-200 text-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {table(
                  developmentalTab,
                  developmentalTabs.find(([key]) => key === developmentalTab)?.[1] ?? 'Milestones',
                  [
                    { key: 'milestone', label: 'Milestone', placeholder: 'Enter milestone' },
                    { key: 'referenceAge', label: 'Reference age*' },
                    { key: 'status', label: 'Status', type: 'select', options: ['Achieved', 'Not achieved', 'Not assessed'] },
                    { key: 'ageAchieved', label: 'Age achieved' },
                    { key: 'unit', label: 'Unit', type: 'select', options: ['Days', 'Weeks', 'Months', 'Years'] },
                  ],
                  undefined,
                  [{ milestone: '', referenceAge: '', status: '', ageAchieved: '', unit: '' }],
                  'developmentalMilestones',
                )}
                <div className="flex gap-2">
                  <input
                    className="apex-input"
                    value={developmentalMilestoneDraft}
                    onChange={(e) => setDevelopmentalMilestoneDraft(e.target.value)}
                    placeholder="Other milestone"
                  />
                  <button
                    type="button"
                    disabled={!developmentalMilestoneDraft.trim()}
                    onClick={() => {
                      set('developmentalMilestones', {
                        ...developmentalMilestones,
                        [developmentalTab]: [
                          ...developmentalRows,
                          {
                            milestone: developmentalMilestoneDraft.trim(),
                            referenceAge: '',
                            status: '',
                            ageAchieved: '',
                            unit: '',
                          },
                        ],
                      });
                      setDevelopmentalMilestoneDraft('');
                    }}
                    className="apex-btn-ghost px-3 py-2 text-[10px]"
                  >
                    + Add
                  </button>
                </div>
                {objectFields(
                  'developmentalMilestones',
                  [
                    ['notes', 'Developmental history notes', { rows: 3 }],
                    ['clinicalSignificance', 'Clinical significance', { rows: 3 }],
                  ],
                  1,
                )}
              </div>,
            )}
          </>
        )}
      </div>
    );
  }

  if (section === 'OBJECTIVE') {
    const systems = v.systemsReview ?? {};
    const updateSystem = (k: string, val: any) => {
      const next = { ...systems, [k]: val };
      if (k === 'heightCm' || k === 'weightKg') {
        const h = Number(next.heightCm) || 0,
          w = Number(next.weightKg) || 0;
        next.bmi = h && w ? Number((w / (h / 100) ** 2).toFixed(2)) : '';
      }
      set('systemsReview', next);
    };
    const height = Number(systems.heightCm) || 0,
      weight = Number(systems.weightKg) || 0;
    const bmiValue = height && weight ? weight / (height / 100) ** 2 : 0;
    const bmi = Number.isFinite(bmiValue) && bmiValue > 0 ? bmiValue.toFixed(2) : '';
    const bmiClassification = classifyBmi(bmiValue);

    // Normalize vitals array in exact order with RR at the bottom
    const existingVitals: any[] = Array.isArray(v.vitals) ? v.vitals : [];
    const getVital = (param: string) => existingVitals.find((x) => x.parameter === param) ?? { parameter: param };
    const updateVital = (param: string, fieldKey: string, val: any) => {
      const byParam = new Map(existingVitals.map((x) => [x.parameter, x]));
      const cur = { ...(byParam.get(param) ?? { parameter: param }), [fieldKey]: val };
      byParam.set(param, cur);
      const ordered = VITAL_ORDER.map((p) => byParam.get(p)).filter(
        (row): row is Record<string, any> =>
          Boolean(row) &&
          Object.entries(row).some(([k, v]) => k !== 'id' && k !== 'parameter' && v !== '' && v !== null && v !== undefined)
      );
      set('vitals', ordered);
    };

    const obs = v.observation ?? {};
    const updateObs = (k: string, val: any) => set('observation', { ...obs, [k]: val });
    const updateObservationStatus = (key: string, val: string) => {
      const next = { ...obs, [key]: val };
      if (key === 'scar') next.scarsWounds = '';
      set('observation', next);
    };
    const renderObservationChoice = (label: string, key: string, options: readonly string[]) => (
      <div key={key} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2.5">
        <span className="text-[11px] font-bold text-apex-navy">{label}</span>
        <select
          aria-label={label}
          className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] text-slate-600"
          value={obs[key] ?? ''}
          onChange={(e) => updateObs(key, e.target.value)}
        >
          <option value="">Select…</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </div>
    );
    const renderObservationCard = (label: string, statusKey: string, remarksKey: string) => {
      const status = statusKey === 'scar' ? obs.scar ?? obs.scarsWounds ?? '' : obs[statusKey] ?? '';
      return (
        <div key={statusKey} className="rounded-xl border border-slate-100 bg-white p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-apex-navy">{label}</span>
            <select
              aria-label={`${label} status`}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] text-slate-600"
              value={status}
              onChange={(e) => updateObservationStatus(statusKey, e.target.value)}
            >
              <option value="">Select…</option>
              {OBSERVATION_STATUS_OPTIONS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
          <label className="mt-1 block">
            <span className="apex-label">Remarks</span>
            <textarea
              rows={2}
              className="apex-input resize-y"
              placeholder="Enter clinical findings"
              value={obs[remarksKey] ?? ''}
              onChange={(e) => updateObs(remarksKey, e.target.value)}
            />
          </label>
        </div>
      );
    };
    const posturalFindings: string[] = Array.isArray(obs.posturalFindings)
      ? obs.posturalFindings.map((finding: unknown) => String(finding ?? ''))
      : typeof obs.posturalFindings === 'string' && obs.posturalFindings
        ? [obs.posturalFindings]
        : [];
    const visiblePosturalFindings = posturalFindings.length ? posturalFindings : [''];
    const updatePosturalFinding = (index: number, value: string) => {
      const next = posturalFindings.length ? [...posturalFindings] : [''];
      next[index] = value;
      updateObs('posturalFindings', next);
    };
    const addPosturalFinding = () =>
      updateObs('posturalFindings', [...(posturalFindings.length ? posturalFindings : ['']), '']);
    const otherFindings: Record<string, any>[] = Array.isArray(obs.otherFindings) ? obs.otherFindings : [];
    const updateOtherFinding = (index: number, key: string, value: string) => {
      const next = [...otherFindings];
      next[index] = { ...next[index], [key]: value };
      updateObs('otherFindings', next);
    };
    const addOtherFinding = () =>
      updateObs('otherFindings', [...otherFindings, { id: crypto.randomUUID(), finding: '', status: '', remarks: '' }]);
    const removeOtherFinding = (index: number) =>
      updateObs('otherFindings', otherFindings.filter((_, rowIndex) => rowIndex !== index));

    const palp = v.palpation ?? {};
    const palpComponents: any[] = Array.isArray(palp.components) ? palp.components : [];
    const updatePalp = (k: string, val: any) => set('palpation', { ...palp, [k]: val });

    // ROM summary rows
    const romRows: any[] = Array.isArray(v.rom) ? v.rom : [];
    const romMovementSpec = ROM_CATALOG[romRegion]?.[romJoint]?.find((m) => m.movement === romMovement);
    const romNeedsSide = romMovementSpec?.hasSide !== false;
    const romAromDiff = calcRomDiff(romNormal, romArom);
    const romPromDiff = calcRomDiff(romNormal, romProm);

    const addRomEntry = () => {
      const endFeelVal = isOtherOption(romEndFeel) && romEndFeelSpec.trim() ? `Other: ${romEndFeelSpec.trim()}` : romEndFeel;
      const entry = {
        id: crypto.randomUUID(),
        region: romRegion,
        jointArea: romJoint,
        motion: `${romNeedsSide ? `${romSide} ` : ''}${romJoint} ${romMovement}`,
        movement: romMovement,
        side: romNeedsSide ? romSide : 'N/A',
        arom: romArom,
        prom: romProm,
        normal: romNormal,
        unit: romMovementSpec?.unit ?? '°',
        aromDiff: romAromDiff,
        promDiff: romPromDiff,
        endFeel: endFeelVal,
      };
      set('rom', [...romRows, entry]);
      setRomArom('');
      setRomProm('');
      setRomEndFeelSpec('');
    };

    const updateRomRow = (idx: number, key: string, val: string) => {
      const next = [...romRows];
      const row = { ...next[idx] };
      if (key === 'arom') {
        row.arom = val;
        row.aromDiff = calcRomDiff(row.normal, row.arom);
      } else if (key === 'prom') {
        row.prom = val;
        row.promDiff = calcRomDiff(row.normal, row.prom);
      } else {
        row[key] = val;
      }
      next[idx] = row;
      set('rom', next);
    };

    // MMT summary rows
    const mmtRows: any[] = Array.isArray(v.mmt) ? v.mmt : [];
    const selectedMuscleSpec = MMT_CATALOG[mmtRegion]?.[mmtJoint]?.find((m) => m.muscleGroup === mmtMuscle);
    const mmtRequiresSide = selectedMuscleSpec?.requiresSide ?? true;

    const addMmtEntry = () => {
      const sidePrefix = mmtRequiresSide ? `${mmtSide === 'Right' ? 'R' : 'L'} ` : '';
      const entry = {
        id: crypto.randomUUID(),
        region: mmtRegion,
        jointArea: mmtJoint,
        muscleGroup: mmtMuscle,
        side: mmtRequiresSide ? mmtSide : 'Midline',
        grade: mmtGrade,
        motionMuscleGroup: `${sidePrefix}${mmtMuscle} – ${mmtGrade}`,
      };
      set('mmt', [...mmtRows, entry]);
    };

    const bp = getVital('BP');
    const pr = getVital('PR');
    const hr = getVital('HR');
    const temp = getVital('Temperature');
    const spo2 = getVital('SpO₂');
    const rr = getVital('RR');

    const renderSystemSubfield = (
      title: string,
      statusKey: string,
      remarksKey: string
    ) => (
      <div key={statusKey} className="rounded-xl border border-slate-200 bg-white p-3 text-apex-navy">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-apex-navy">{title}</span>
          <select
            aria-label={`${title} status`}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-apex-navy outline-none focus:border-apex-teal"
            value={systems[statusKey] ?? ''}
            onChange={(e) => updateSystem(statusKey, e.target.value)}
          >
            <option value="">Status…</option>
            {SYSTEM_STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <input
          className="apex-input"
          placeholder="Enter clinical findings"
          value={systems[remarksKey] ?? ''}
          onChange={(e) => updateSystem(remarksKey, e.target.value)}
        />
      </div>
    );

    return (
      <div className="space-y-4">
        {group(
          'O.1 · Systems Review',
          <div className="space-y-4">
            {/* Cardiovascular / Pulmonary & Vital Signs */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-apex-navy">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-apex-navy">O.1.1 · Cardiovascular / Pulmonary System</div>
                <select
                  aria-label="Cardiovascular status"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-apex-navy"
                  value={systems.cardiovascularStatus ?? ''}
                  onChange={(e) => updateSystem('cardiovascularStatus', e.target.value)}
                >
                  <option value="">Status…</option>
                  {SYSTEM_STATUS_OPTIONS.map((opt) => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-3">
                <div className="text-[11px] font-bold text-apex-navy">Vital Signs</div>

                {/* A. Blood Pressure (BP) */}
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="mb-2 text-[11px] font-bold text-apex-navy">Blood Pressure (BP)</div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <label className="block">
                      <span className="apex-label">Value</span>
                      <div className="relative">
                        <input
                          className="apex-input pr-14"
                          placeholder="e.g. 120/80"
                          value={bp.value ?? ''}
                          onChange={(e) => updateVital('BP', 'value', e.target.value)}
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                          mmHg
                        </span>
                      </div>
                    </label>
                    <label className="block">
                      <span className="apex-label">Site</span>
                      <select className="apex-input" value={bp.site ?? ''} onChange={(e) => updateVital('BP', 'site', e.target.value)}>
                        <option value="">Select…</option>
                        {BP_SITE_OPTIONS.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    </label>
                    <SelectWithSpecify
                      label="Method"
                      value={bp.method ?? ''}
                      specifyValue={bp.methodSpecify}
                      options={BP_METHOD_OPTIONS}
                      onChange={(val) => updateVital('BP', 'method', val)}
                      onSpecifyChange={(val) => updateVital('BP', 'methodSpecify', val)}
                    />
                    <SelectWithSpecify
                      label="Position"
                      value={bp.position ?? ''}
                      specifyValue={bp.positionSpecify}
                      options={BP_POSITION_OPTIONS}
                      onChange={(val) => updateVital('BP', 'position', val)}
                      onSpecifyChange={(val) => updateVital('BP', 'positionSpecify', val)}
                    />
                    <label className="block">
                      <span className="apex-label">Remarks</span>
                      <input
                        className="apex-input"
                        placeholder="Enter clinical findings"
                        value={bp.remarks ?? ''}
                        onChange={(e) => updateVital('BP', 'remarks', e.target.value)}
                      />
                    </label>
                  </div>
                </div>

                {/* B. Pulse Rate (PR) */}
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="mb-2 text-[11px] font-bold text-apex-navy">Pulse Rate (PR)</div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <UnitNumberInput
                      label="Value"
                      unit="bpm"
                      value={pr.value ?? ''}
                      onChange={(val) => updateVital('PR', 'value', val)}
                    />
                    <label className="block">
                      <span className="apex-label">Site</span>
                      <select className="apex-input" value={pr.site ?? ''} onChange={(e) => updateVital('PR', 'site', e.target.value)}>
                        <option value="">Select…</option>
                        {PR_SITE_OPTIONS.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="apex-label">Method</span>
                      <select className="apex-input" value={pr.method ?? ''} onChange={(e) => updateVital('PR', 'method', e.target.value)}>
                        <option value="">Select…</option>
                        {PR_METHOD_OPTIONS.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    </label>
                    <SelectWithSpecify
                      label="Position"
                      value={pr.position ?? ''}
                      specifyValue={pr.positionSpecify}
                      options={PR_POSITION_OPTIONS}
                      onChange={(val) => updateVital('PR', 'position', val)}
                      onSpecifyChange={(val) => updateVital('PR', 'positionSpecify', val)}
                    />
                    <label className="block">
                      <span className="apex-label">Remarks</span>
                      <select className="apex-input" value={pr.remarks ?? ''} onChange={(e) => updateVital('PR', 'remarks', e.target.value)}>
                        <option value="">Select…</option>
                        {PR_REMARKS_OPTIONS.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                {/* D. Heart Rate (HR) */}
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="mb-2 text-[11px] font-bold text-apex-navy">Heart Rate (HR)</div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                    <UnitNumberInput
                      label="Value"
                      unit="bpm"
                      value={hr.value ?? ''}
                      onChange={(val) => updateVital('HR', 'value', val)}
                    />
                    <label className="block">
                      <span className="apex-label">Side</span>
                      <select className="apex-input" value={hr.side ?? ''} onChange={(e) => updateVital('HR', 'side', e.target.value)}>
                        <option value="">Select…</option>
                        {SIDE_OPTIONS.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="apex-label">Site</span>
                      <input
                        className="apex-input"
                        placeholder="Enter site…"
                        value={hr.site ?? ''}
                        onChange={(e) => updateVital('HR', 'site', e.target.value)}
                      />
                    </label>
                    <SelectWithSpecify
                      label="Method"
                      value={hr.method ?? ''}
                      specifyValue={hr.methodSpecify}
                      options={HR_METHOD_OPTIONS}
                      onChange={(val) => updateVital('HR', 'method', val)}
                      onSpecifyChange={(val) => updateVital('HR', 'methodSpecify', val)}
                    />
                    <SelectWithSpecify
                      label="Position"
                      value={hr.position ?? ''}
                      specifyValue={hr.positionSpecify}
                      options={HR_POSITION_OPTIONS}
                      onChange={(val) => updateVital('HR', 'position', val)}
                      onSpecifyChange={(val) => updateVital('HR', 'positionSpecify', val)}
                    />
                    <SelectWithSpecify
                      label="Remarks"
                      value={hr.remarks ?? ''}
                      specifyValue={hr.remarksSpecify}
                      options={HR_REMARKS_OPTIONS}
                      onChange={(val) => updateVital('HR', 'remarks', val)}
                      onSpecifyChange={(val) => updateVital('HR', 'remarksSpecify', val)}
                    />
                  </div>
                </div>

                {/* E. Temperature */}
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="mb-2 text-[11px] font-bold text-apex-navy">Temperature</div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <UnitNumberInput
                      label="Value"
                      unit="°C"
                      value={temp.value ?? ''}
                      onChange={(val) => updateVital('Temperature', 'value', val)}
                    />
                    <label className="block">
                      <span className="apex-label">Side</span>
                      <select className="apex-input" value={temp.side ?? ''} onChange={(e) => updateVital('Temperature', 'side', e.target.value)}>
                        <option value="">Select…</option>
                        {TEMP_SIDE_OPTIONS.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    </label>
                    <SelectWithSpecify
                      label="Site"
                      value={temp.site ?? ''}
                      specifyValue={temp.siteSpecify}
                      options={TEMP_SITE_OPTIONS}
                      onChange={(val) => updateVital('Temperature', 'site', val)}
                      onSpecifyChange={(val) => updateVital('Temperature', 'siteSpecify', val)}
                    />
                    <SelectWithSpecify
                      label="Method"
                      value={temp.method ?? ''}
                      specifyValue={temp.methodSpecify}
                      options={TEMP_METHOD_OPTIONS}
                      onChange={(val) => updateVital('Temperature', 'method', val)}
                      onSpecifyChange={(val) => updateVital('Temperature', 'methodSpecify', val)}
                    />
                    <SelectWithSpecify
                      label="Position"
                      value={temp.position ?? ''}
                      specifyValue={temp.positionSpecify}
                      options={TEMP_POSITION_OPTIONS}
                      onChange={(val) => updateVital('Temperature', 'position', val)}
                      onSpecifyChange={(val) => updateVital('Temperature', 'positionSpecify', val)}
                    />
                  </div>
                </div>

                {/* F. Oxygen Saturation (SpO₂) */}
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="mb-2 text-[11px] font-bold text-apex-navy">Oxygen Saturation (SpO₂)</div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                    <UnitNumberInput
                      label="Value"
                      unit="%"
                      value={spo2.value ?? ''}
                      onChange={(val) => updateVital('SpO₂', 'value', val)}
                    />
                    <SelectWithSpecify
                      label="Site"
                      value={spo2.site ?? ''}
                      specifyValue={spo2.siteSpecify}
                      options={SPO2_SITE_OPTIONS}
                      onChange={(val) => updateVital('SpO₂', 'site', val)}
                      onSpecifyChange={(val) => updateVital('SpO₂', 'siteSpecify', val)}
                    />
                    <label className="block">
                      <span className="apex-label">Side</span>
                      <select className="apex-input" value={spo2.side ?? ''} onChange={(e) => updateVital('SpO₂', 'side', e.target.value)}>
                        <option value="">Select…</option>
                        {SIDE_OPTIONS.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    </label>
                    <SelectWithSpecify
                      label="Method"
                      value={spo2.method ?? ''}
                      specifyValue={spo2.methodSpecify}
                      options={SPO2_METHOD_OPTIONS}
                      onChange={(val) => updateVital('SpO₂', 'method', val)}
                      onSpecifyChange={(val) => updateVital('SpO₂', 'methodSpecify', val)}
                    />
                    <SelectWithSpecify
                      label="Position"
                      value={spo2.position ?? ''}
                      specifyValue={spo2.positionSpecify}
                      options={SPO2_POSITION_OPTIONS}
                      onChange={(val) => updateVital('SpO₂', 'position', val)}
                      onSpecifyChange={(val) => updateVital('SpO₂', 'positionSpecify', val)}
                    />
                    <SelectWithSpecify
                      label="Remarks"
                      value={spo2.remarks ?? ''}
                      specifyValue={spo2.remarksSpecify}
                      options={SPO2_REMARKS_OPTIONS}
                      onChange={(val) => updateVital('SpO₂', 'remarks', val)}
                      onSpecifyChange={(val) => updateVital('SpO₂', 'remarksSpecify', val)}
                    />
                  </div>
                </div>

                {/* C. Respiratory Rate (RR) — moved to bottom of Vital Signs */}
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="mb-2 text-[11px] font-bold text-apex-navy">Respiratory Rate (RR)</div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <SelectWithSpecify
                      label="Breathing Pattern"
                      value={rr.breathingPattern ?? ''}
                      specifyValue={rr.breathingPatternSpecify}
                      options={RR_BREATHING_PATTERN_OPTIONS}
                      onChange={(val) => updateVital('RR', 'breathingPattern', val)}
                      onSpecifyChange={(val) => updateVital('RR', 'breathingPatternSpecify', val)}
                    />
                    <UnitNumberInput
                      label="Value"
                      unit="cpm"
                      value={rr.value ?? ''}
                      onChange={(val) => updateVital('RR', 'value', val)}
                    />
                    <SelectWithSpecify
                      label="Method"
                      value={rr.method ?? ''}
                      specifyValue={rr.methodSpecify}
                      options={RR_METHOD_OPTIONS}
                      onChange={(val) => updateVital('RR', 'method', val)}
                      onSpecifyChange={(val) => updateVital('RR', 'methodSpecify', val)}
                    />
                    <SelectWithSpecify
                      label="Position"
                      value={rr.position ?? ''}
                      specifyValue={rr.positionSpecify}
                      options={RR_POSITION_OPTIONS}
                      onChange={(val) => updateVital('RR', 'position', val)}
                      onSpecifyChange={(val) => updateVital('RR', 'positionSpecify', val)}
                    />
                    <SelectWithSpecify
                      label="Remarks"
                      value={rr.remarks ?? ''}
                      specifyValue={rr.remarksSpecify}
                      options={RR_REMARKS_OPTIONS}
                      onChange={(val) => updateVital('RR', 'remarks', val)}
                      onSpecifyChange={(val) => updateVital('RR', 'remarksSpecify', val)}
                    />
                  </div>
                </div>

                {/* Edema — placed below all vital signs */}
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="text-[11px] font-bold text-apex-navy">Edema</div>
                    <select
                      aria-label="Edema status"
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-apex-navy outline-none focus:border-apex-teal"
                      value={systems.edemaStatus ?? ''}
                      onChange={(e) => updateSystem('edemaStatus', e.target.value)}
                    >
                      <option value="">Status…</option>
                      <option value="(+)">(+)</option>
                      <option value="(−)">(−)</option>
                      <option value="Not assessed">Not assessed</option>
                    </select>
                  </div>
                  <label className="block">
                    <span className="apex-label">Findings</span>
                    <input
                      className="apex-input"
                      value={systems.edema ?? ''}
                      onChange={(e) => updateSystem('edema', e.target.value)}
                      placeholder="Enter clinical findings"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Integumentary — explicit high-contrast panel */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-apex-navy">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-apex-navy px-3.5 py-2.5 text-white">
                <span className="text-xs font-bold tracking-wide text-white">O.1.2 · Integumentary System</span>
                <select
                  aria-label="Integumentary status"
                  className="rounded-lg border border-white/25 bg-white px-3 py-1 text-[11px] font-bold text-apex-navy"
                  value={systems.integumentaryStatus ?? ''}
                  onChange={(e) => updateSystem('integumentaryStatus', e.target.value)}
                >
                  <option value="">Status…</option>
                  {SYSTEM_STATUS_OPTIONS.map((opt) => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {renderSystemSubfield('Integrity', 'skinIntegrityStatus', 'skinIntegrity')}
                {renderSystemSubfield('Texture', 'skinTextureStatus', 'skinTexture')}
                {renderSystemSubfield('Color', 'skinColorStatus', 'skinColor')}
                {renderSystemSubfield('Elasticity', 'skinElasticityStatus', 'skinElasticity')}
              </div>
            </div>

            {/* Musculoskeletal — explicit high-contrast panel */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-apex-navy">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-apex-navy px-3.5 py-2.5 text-white">
                <span className="text-xs font-bold tracking-wide text-white">O.1.3 · Musculoskeletal System</span>
                <select
                  aria-label="Musculoskeletal status"
                  className="rounded-lg border border-white/25 bg-white px-3 py-1 text-[11px] font-bold text-apex-navy"
                  value={systems.musculoskeletalStatus ?? ''}
                  onChange={(e) => updateSystem('musculoskeletalStatus', e.target.value)}
                >
                  <option value="">Status…</option>
                  {SYSTEM_STATUS_OPTIONS.map((opt) => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-3 grid-cols-1">
                {renderSystemSubfield('Gross Symmetry', 'grossSymmetryStatus', 'grossSymmetry')}
                {renderSystemSubfield('Gross ROM', 'grossRomStatus', 'grossRom')}
                {renderSystemSubfield('Gross Muscle Strength', 'grossStrengthStatus', 'grossStrength')}
              </div>
            </div>

            {/* Height (Ht) & Weight (Wt) directly after Musculoskeletal */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-apex-navy">
              <div className="mb-3 text-xs font-bold text-apex-navy">Anthropometric Baseline (Height &amp; Weight)</div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <UnitNumberInput
                  label="Height (Ht)"
                  unit="cm"
                  value={systems.heightCm ?? ''}
                  onChange={(val) => updateSystem('heightCm', val === '' ? '' : Number(val))}
                />
                <UnitNumberInput
                  label="Weight (Wt)"
                  unit="kg"
                  value={systems.weightKg ?? ''}
                  onChange={(val) => updateSystem('weightKg', val === '' ? '' : Number(val))}
                />
                <div className="flex flex-col justify-end">
                  <div className="rounded-xl bg-teal-50 px-3 py-2.5 text-[11px] font-bold text-teal-900">
                    <span className="block text-[10px] font-semibold">Calculated BMI</span>
                    <span>{bmi || 'Enter Ht & Wt'}</span>
                  </div>
                </div>
                <div className="flex flex-col justify-end">
                  <div className="rounded-xl bg-blue-50 px-3 py-2.5 text-apex-navy">
                    <span className="block text-[10px] font-semibold">Weight Status Classification</span>
                    <span className="mt-0.5 block text-[11px] font-bold">
                      {bmiClassification?.label ?? 'Enter Ht & Wt'}
                    </span>
                    <span className="mt-0.5 block text-[9px] text-slate-500">
                      {bmiClassification ? `BMI ${bmiClassification.range}` : 'Adult BMI categories'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Neuromuscular immediately after Height & Weight */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2 text-apex-navy sm:p-3">
              <div className="mb-2 flex items-center justify-between gap-2 px-2 py-1">
                <span className="rounded-xl bg-apex-blue px-3 py-2 text-xs font-bold text-white">
                  0.1.4 · Neuromuscular
                </span>
                <select
                  aria-label="Neuromuscular status"
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-semibold text-apex-navy"
                  value={systems.neuromuscularStatus ?? ''}
                  onChange={(e) => updateSystem('neuromuscularStatus', e.target.value)}
                >
                  <option value="">Status…</option>
                  {SYSTEM_STATUS_OPTIONS.map((opt) => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                {([
                  ['gait', 'Gait'],
                  ['locomotion', 'Locomotion'],
                ] as const).map(([key, label]) => (
                  <div key={key} className="rounded-xl border border-slate-100 bg-white p-3">
                    <h4 className="text-[11px] font-bold text-apex-navy">{label}</h4>
                    <label className="mt-1 block">
                      <span className="apex-label">Remarks</span>
                      <textarea
                        rows={2}
                        className="apex-input resize-y"
                        placeholder="Enter clinical findings"
                        value={systems[key] ?? ''}
                        onChange={(e) => updateSystem(key, e.target.value)}
                      />
                    </label>
                  </div>
                ))}
                {([
                  ['balance', 'Balance'],
                  ['motorFunction', 'Motor Function'],
                  ['motorControl', 'Motor Control'],
                  ['motorLearning', 'Motor Learning'],
                ] as const).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2.5">
                    <span className="text-[11px] font-bold text-apex-navy">{label}</span>
                    <select
                      aria-label={`${label} status`}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-semibold text-apex-navy"
                      value={systems[key] ?? ''}
                      onChange={(e) => updateSystem(key, e.target.value)}
                    >
                      <option value="">Status…</option>
                      {SYSTEM_STATUS_OPTIONS.map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                ))}
                <div className="border-t border-slate-200 pt-2">
                  {([
                      ['communication', 'Communication'],
                      ['affect', 'Affect'],
                      ['cognition', 'Cognition'],
                      ['learningBarriers', 'Learning Barriers'],
                      ['learningStyle', 'Learning Style'],
                      ['educationNeeds', 'Education Needs'],
                    ] as const).map(([key, label], index) => (
                    <div key={key} className="mb-2 rounded-xl border border-slate-100 bg-white p-3 last:mb-0">
                        <h4 className="rounded-xl bg-apex-blue px-3 py-2 text-[11px] font-bold text-white">
                          0.1.{index + 5} · {label}
                        </h4>
                        <textarea
                          rows={2}
                          className="apex-input mt-2 resize-y"
                          placeholder="Enter clinical findings"
                          value={systems[key] ?? ''}
                          onChange={(e) => updateSystem(key, e.target.value)}
                        />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>,
          undefined,
          undefined,
          true
        )}

        <div className="rounded-xl bg-apex-navy px-4 py-3 text-white">
          <h3 className="text-sm font-bold">Test and Measures</h3>
        </div>

        {/* O.2.1 · Observational Inspection */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-apex-navy">
          <h3 className="mb-3 px-1 text-xs font-bold text-apex-navy">Observational Inspection (OI)</h3>
          <div className="space-y-2">
            {renderObservationChoice('Ambulation', 'ambulatoryStatus', [
              'Independent',
              'With supervision',
              'With assistance',
              'Non-ambulatory',
            ])}
            {renderObservationChoice('Body Type', 'bodyType', ['Ectomorph', 'Mesomorph', 'Endomorph', 'Mixed'])}
            <div className="rounded-xl border border-slate-100 bg-white p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-apex-navy">Postural Deviation</span>
                <select
                  aria-label="Postural deviation status"
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] text-slate-600"
                  value={obs.posturalGaitDeviations ?? ''}
                  onChange={(e) => updateObs('posturalGaitDeviations', e.target.value)}
                >
                  <option value="">Select…</option>
                  {OBSERVATION_STATUS_OPTIONS.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="mt-2">
                <span className="apex-label">Postural findings</span>
                <div className="space-y-1.5">
                  {visiblePosturalFindings.map((finding, index) => (
                    <label key={index} className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500">{String.fromCharCode(97 + index)}.</span>
                      <input
                        aria-label={`Postural finding ${index + 1}`}
                        className="apex-input"
                        placeholder="Enter clinical findings"
                        value={finding}
                        onChange={(e) => updatePosturalFinding(index, e.target.value)}
                      />
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  className="apex-btn-ghost mt-1.5 w-full justify-center px-3 py-1.5 text-[9px]"
                  onClick={addPosturalFinding}
                >
                  <Icon name="plus" size={12} />
                  Add postural finding
                </button>
              </div>
            </div>
            {renderObservationCard('Gait Deviation', 'gaitDeviation', 'gaitDeviationRemarks')}
            {renderObservationCard('Swelling', 'swelling', 'swellingRemarks')}
            {renderObservationCard('Scar', 'scar', 'scarRemarks')}
            {renderObservationCard('Wounds', 'wounds', 'woundsRemarks')}
            {renderObservationCard('Muscle Atrophy', 'atrophy', 'atrophyRemarks')}
            {renderObservationCard('Assistive Devices', 'assistiveDevices', 'assistiveDevicesRemarks')}
            {renderObservationCard('Orthosis / Brace', 'orthoses', 'orthosesRemarks')}
            {otherFindings.map((finding, index) => (
              <div key={finding.id ?? index} className="rounded-xl border border-slate-100 bg-white p-3">
                <div className="flex items-center gap-2">
                  <input
                    aria-label={`Other observation name ${index + 1}`}
                    className="apex-input font-bold"
                    placeholder="Enter clinical findings"
                    value={finding.finding ?? ''}
                    onChange={(e) => updateOtherFinding(index, 'finding', e.target.value)}
                  />
                  <select
                    aria-label={`Other observation ${index + 1} status`}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] text-slate-600"
                    value={finding.status ?? ''}
                    onChange={(e) => updateOtherFinding(index, 'status', e.target.value)}
                  >
                    <option value="">Select…</option>
                    {OBSERVATION_STATUS_OPTIONS.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    aria-label={`Remove other observation ${index + 1}`}
                    className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    onClick={() => removeOtherFinding(index)}
                  >
                    <Icon name="close" size={13} />
                  </button>
                </div>
                <label className="mt-1 block">
                  <span className="apex-label">Remarks</span>
                  <textarea
                    rows={2}
                    className="apex-input resize-y"
                    placeholder="Enter clinical findings"
                    value={finding.remarks ?? ''}
                    onChange={(e) => updateOtherFinding(index, 'remarks', e.target.value)}
                  />
                </label>
              </div>
            ))}
            {obs.notes && (
              <label className="block rounded-xl border border-slate-100 bg-white p-3">
                <span className="apex-label">Observational Inspection Notes</span>
                <textarea
                  rows={2}
                  className="apex-input resize-y"
                  placeholder="Enter clinical findings"
                  value={obs.notes}
                  onChange={(e) => updateObs('notes', e.target.value)}
                />
              </label>
            )}
            <button
              type="button"
              className="apex-btn-ghost w-full justify-center px-3 py-1.5 text-[9px]"
              onClick={addOtherFinding}
            >
              <Icon name="plus" size={12} />
              Add other observational finding
            </button>
          </div>
        </div>

        {/* O.2.2 · Palpation */}
        {group(
          'O.2.2 · Palpation',
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectWithSpecify
                label="Temperature"
                value={palp.temperature ?? ''}
                specifyValue={palp.temperatureSpecify}
                options={PALPATION_TEMPERATURE_OPTIONS}
                onChange={(val) => updatePalp('temperature', val)}
                onSpecifyChange={(val) => updatePalp('temperatureSpecify', val)}
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {(palpComponents.length ? palpComponents : [
                { id: 'spasm', name: 'Muscle Spasm', status: palp.spasm ?? '' },
                { id: 'tenderness', name: 'Tenderness', status: palp.tenderness ?? '' },
                { id: 'edema', name: 'Edema', status: palp.edema ?? '' },
              ]).map((component: any, idx: number) => (
                <div
                  key={component.id ?? idx}
                  className={`grid items-end gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 ${
                    palpComponents.length
                      ? 'grid-cols-[minmax(0,1fr)_auto_auto]'
                      : 'grid-cols-[minmax(0,1fr)_auto]'
                  }`}
                >
                  <input
                    aria-label="Palpation component"
                    className="apex-input"
                    value={component.name ?? ''}
                    placeholder="Component name"
                    onChange={(e) => {
                      const base = palpComponents.length ? palpComponents : [
                        { id: 'spasm', name: 'Muscle Spasm', status: palp.spasm ?? '' },
                        { id: 'tenderness', name: 'Tenderness', status: palp.tenderness ?? '' },
                        { id: 'edema', name: 'Edema', status: palp.edema ?? '' },
                      ];
                      const next = [...base];
                      next[idx] = { ...next[idx], name: e.target.value };
                      updatePalp('components', next);
                    }}
                  />
                  <PlusMinusToggle
                    label="Status"
                    value={component.status ?? ''}
                    onChange={(status) => {
                      const base = palpComponents.length ? palpComponents : [
                        { id: 'spasm', name: 'Muscle Spasm', status: palp.spasm ?? '' },
                        { id: 'tenderness', name: 'Tenderness', status: palp.tenderness ?? '' },
                        { id: 'edema', name: 'Edema', status: palp.edema ?? '' },
                      ];
                      const next = [...base];
                      next[idx] = { ...next[idx], status };
                      updatePalp('components', next);
                    }}
                  />
                  {palpComponents.length > 0 && (
                    <button
                      type="button"
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => updatePalp('components', palpComponents.filter((_, i) => i !== idx))}
                    >
                      <Icon name="close" size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              className="apex-btn-ghost px-3 py-1.5 text-[9px]"
              onClick={() => updatePalp('components', [
                ...(palpComponents.length ? palpComponents : [
                  { id: 'spasm', name: 'Muscle Spasm', status: palp.spasm ?? '' },
                  { id: 'tenderness', name: 'Tenderness', status: palp.tenderness ?? '' },
                  { id: 'edema', name: 'Edema', status: palp.edema ?? '' },
                ]),
                { id: `component-${Date.now()}`, name: '', status: '' },
              ])}
            >
              <Icon name="plus" size={12} />
              Add Palpation Component
            </button>
            <label className="block">
              <span className="apex-label">Palpation Notes</span>
              <textarea
                rows={2}
                className="apex-input"
                placeholder="Enter clinical findings"
                value={palp.notes ?? ''}
                onChange={(e) => updatePalp('notes', e.target.value)}
              />
            </label>
          </div>
        )}

        {/* O.2.3 · Range of Motion (ROM) with cascading selectors, ° formatter & auto-calc */}
        {group(
          'O.2.3 · Range of Motion (ROM)',
          <>
            <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="mb-3 text-[11px] font-bold text-apex-navy">Configure ROM Entry</div>
              <div className="mb-3">
                <span className="apex-label">Body Region</span>
                <div className="flex flex-wrap gap-2">
                  {ROM_BODY_REGIONS.map((region) => (
                    <button
                      key={region}
                      type="button"
                      onClick={() => setRomRegion(region)}
                      className={`rounded-lg border px-3 py-1.5 text-[10px] font-bold ${
                        romRegion === region
                          ? 'border-apex-navy bg-apex-navy text-white'
                          : 'border-slate-200 bg-white text-apex-navy hover:border-apex-teal'
                      }`}
                    >
                      {region}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="block">
                  <span className="apex-label">Joint / Area</span>
                  <select className="apex-input" value={romJoint} onChange={(e) => setRomJoint(e.target.value)}>
                    {romJoints.map((j) => (
                      <option key={j} value={j}>
                        {j}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="apex-label">Movement</span>
                  <select className="apex-input" value={romMovement} onChange={(e) => setRomMovement(e.target.value)}>
                    {romMovements.map((m) => (
                      <option key={m.movement} value={m.movement}>
                        {m.movement}
                      </option>
                    ))}
                  </select>
                </label>
                {romNeedsSide && (
                  <label className="block">
                    <span className="apex-label">Side</span>
                    <select className="apex-input" value={romSide} onChange={(e) => setRomSide(e.target.value)}>
                      {SIDE_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {romMovementSpec && (
                <div className="mt-3 rounded-xl border border-apex-teal/20 bg-apex-wash px-3 py-2.5">
                  <span className="text-[9px] font-bold uppercase tracking-wide text-slate-500">Selected Motion</span>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-apex-navy">{romMovement}</span>
                    <span className="text-[11px] font-bold text-apex-teal">Normative ROM: {romMovementSpec.normal}</span>
                  </div>
                </div>
              )}

              <div className="mt-3 flex justify-end">
                <button type="button" onClick={addRomEntry} className="apex-btn-primary px-4 py-2 text-[10px]">
                  <Icon name="plus" size={13} />
                  Add ROM Entry
                </button>
              </div>
            </div>

            {romRows.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border-b border-slate-100 px-3 py-2 text-[8px] font-bold uppercase text-slate-500">Side</th>
                      <th className="border-b border-slate-100 px-3 py-2 text-[8px] font-bold uppercase text-slate-500">Joint</th>
                      <th className="border-b border-slate-100 px-3 py-2 text-[8px] font-bold uppercase text-slate-500">Movement</th>
                      <th className="w-8 border-b border-slate-100" />
                    </tr>
                  </thead>
                  <tbody>
                    {romRows.map((row, idx) => (
                      <tr key={row.id ?? idx} className="border-b border-slate-50 last:border-0">
                        <td className="px-3 py-2 text-[10px] font-semibold text-apex-navy">{row.side || '—'}</td>
                        <td className="px-3 py-2 text-[10px] font-semibold text-apex-navy">{row.jointArea || '—'}</td>
                        <td className="px-3 py-2 text-[10px] font-semibold text-apex-navy">{row.movement || '—'}</td>
                        <td className="px-1">
                          <button
                            type="button"
                            aria-label="Remove ROM entry"
                            onClick={() => set('rom', romRows.filter((_, j) => idx !== j))}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Icon name="close" size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="mt-3">{field('romSignificance', 'ROM Significance', { rows: 2 })}</div>
          </>,
          'Select Body Region, Joint/Area, and Movement, then add an ROM entry.'
        )}

        {/* O.2.4 · Manual Muscle Testing (MMT) */}
        {group(
          'O.2.4 · Manual Muscle Testing (MMT)',
          <>
            <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="mb-3 text-[11px] font-bold text-apex-navy">Configure Muscle Group Entry</div>
              <div className="mb-3">
                <span className="apex-label">Body Region</span>
                <div className="flex flex-wrap gap-2">
                  {BODY_REGIONS.map((region) => (
                    <button
                      key={region}
                      type="button"
                      onClick={() => setMmtRegion(region)}
                      className={`rounded-lg border px-3 py-1.5 text-[10px] font-bold ${
                        mmtRegion === region
                          ? 'border-apex-navy bg-apex-navy text-white'
                          : 'border-slate-200 bg-white text-apex-navy hover:border-apex-teal'
                      }`}
                    >
                      {region}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="block">
                  <span className="apex-label">Joint / Area</span>
                  <select className="apex-input" value={mmtJoint} onChange={(e) => setMmtJoint(e.target.value)}>
                    {mmtJoints.map((j) => (
                      <option key={j} value={j}>
                        {j}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="apex-label">Muscle Group</span>
                  <select className="apex-input" value={mmtMuscle} onChange={(e) => setMmtMuscle(e.target.value)}>
                    {mmtMuscles.map((m) => (
                      <option key={m.muscleGroup} value={m.muscleGroup}>
                        {m.muscleGroup}
                      </option>
                    ))}
                  </select>
                </label>
                {mmtRequiresSide && (
                  <label className="block">
                    <span className="apex-label">Side</span>
                    <select className="apex-input" value={mmtSide} onChange={(e) => setMmtSide(e.target.value)}>
                      {SIDE_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="block">
                  <span className="apex-label">MMT Grade</span>
                  <select className="apex-input" value={mmtGrade} onChange={(e) => setMmtGrade(e.target.value)}>
                    {MMT_GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="mt-3 flex justify-end">
                <button type="button" onClick={addMmtEntry} className="apex-btn-primary px-4 py-2 text-[10px]">
                  <Icon name="plus" size={13} />
                  Add Muscle Group
                </button>
              </div>
            </div>

            {mmtRows.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[500px] border-collapse text-left">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="border-b border-slate-100 px-3 py-2 text-[8px] font-bold uppercase text-slate-500">Summary</th>
                      <th className="border-b border-slate-100 px-3 py-2 text-[8px] font-bold uppercase text-slate-500">Side</th>
                      <th className="border-b border-slate-100 px-3 py-2 text-[8px] font-bold uppercase text-slate-500">Grade</th>
                      <th className="w-8 border-b border-slate-100" />
                    </tr>
                  </thead>
                  <tbody>
                    {mmtRows.map((row, idx) => (
                      <tr key={row.id ?? idx} className="border-b border-slate-50 last:border-0">
                        <td className="px-3 py-2 text-[10px] font-semibold text-apex-navy">{row.motionMuscleGroup}</td>
                        <td className="px-3 py-2 text-[10px] text-slate-600">{row.side || '—'}</td>
                        <td className="p-1.5">
                          <select
                            aria-label="MMT Grade"
                            className="apex-input min-w-28 px-2 py-1 text-[10px]"
                            value={row.grade ?? ''}
                            onChange={(e) => {
                              const nextGrade = e.target.value;
                              const next = [...mmtRows];
                              const sidePrefix =
                                row.side === 'Right' ? 'R ' : row.side === 'Left' ? 'L ' : '';
                              const baseLabel = row.muscleGroup ?? String(row.motionMuscleGroup ?? '').split(' – ')[0];
                              next[idx] = {
                                ...row,
                                grade: nextGrade,
                                motionMuscleGroup: row.muscleGroup
                                  ? `${sidePrefix}${baseLabel} – ${nextGrade}`
                                  : `${baseLabel} – ${nextGrade}`,
                              };
                              set('mmt', next);
                            }}
                          >
                            {MMT_GRADE_OPTIONS.map((g) => (
                              <option key={g} value={g}>
                                {g}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-1">
                          <button
                            type="button"
                            aria-label="Remove muscle group"
                            onClick={() => set('mmt', mmtRows.filter((_, j) => idx !== j))}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Icon name="close" size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-3 rounded-xl bg-apex-wash p-3">
              <div className="mb-2 text-[10px] font-bold">MMT Grade Legend</div>
              <div className="mt-2 grid gap-1 sm:grid-cols-2">
                {MMT_GRADES.map((x) => (
                  <div key={x.grade} className="text-[9px]">
                    <b>{x.grade}</b> — {x.description}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3">{field('mmtSignificance', 'MMT Significance', { rows: 2 })}</div>
          </>
        )}

        {group(
          'O.2.5 · Postural Assessment',
          <>
            {table('posturalAssessment', 'Postural findings', [
              {
                key: 'position',
                label: 'Position',
                type: 'select',
                options: ['Standing', 'Sitting', 'Supine', 'Prone', 'Side-lying', 'Other (Specify)'],
              },
              { key: 'anterior', label: 'Anterior' },
              { key: 'posterior', label: 'Posterior' },
              { key: 'lateral', label: 'Lateral' },
            ])}
            <div className="mt-3">{field('posturalSignificance', 'Postural Significance', { rows: 2 })}</div>
          </>
        )}

        {group(
          'O.2.6 · Special Tests',
          <>
            {table('specialTests', 'Special tests', [
              { key: 'test', label: 'Test' },
              { key: 'procedure', label: 'Procedure' },
              { key: 'positiveSign', label: 'Positive sign' },
              { key: 'patientResponse', label: 'Patient response' },
              { key: 'indication', label: 'Indication' },
            ])}
            <div className="mt-3">{field('specialTestSignificance', 'Significance', { rows: 2 })}</div>
          </>
        )}

        {group(
          'O.2.7 · Pain Scale Assessment',
          objectFields('painScaleAssessment', [
            ['scale', 'Scale used'],
            ['location', 'Location'],
            ['score', 'Score'],
            ['reference', 'Reference'],
            ['additionalFindings', 'Additional findings', { rows: 2 }],
          ])
        )}

        {group(
          'O.2.8 · Assessment Tools / Outcome Measures',
          table('outcomeMeasures', 'Outcome measures', [
            {
              key: 'name',
              label: 'Name',
              action: (
                <button
                  type="button"
                  aria-label="Open outcome measure folders"
                  title="Open outcome measure folders"
                  onClick={() => setOutcomeLibraryOpen(true)}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-apex-blue transition hover:bg-apex-teal/10 hover:text-apex-teal"
                >
                  <Icon name="folder" size={14} />
                </button>
              ),
            },
            { key: 'date', label: 'Assessment date' },
            { key: 'itemScores', label: 'Item scores' },
            { key: 'subscaleScores', label: 'Subscale scores' },
            { key: 'total', label: 'Total' },
            { key: 'scoringReference', label: 'Scoring reference' },
            { key: 'significance', label: 'Significance' },
          ])
        )}
        {group(
          'O.2.9 · Additional Tests and Measures',
          <>
            <p className="mb-3 text-[9px] leading-4 text-slate-500">
              Proposed expandable examination library. Select only categories approved for use in the APEX scope.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {EXPANDED_LIBRARY.map((category) => {
                const selected: string[] = Array.isArray(v.additionalTestCategories) ? v.additionalTestCategories : [];
                const active = selected.includes(category);
                return (
                  <label key={category} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-[10px] text-apex-navy">
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={(e) =>
                        set(
                          'additionalTestCategories',
                          e.target.checked ? [...selected, category] : selected.filter((item) => item !== category)
                        )
                      }
                    />
                    {category}
                  </label>
                );
              })}
            </div>
            <div className="mt-3">{field('additionalTestsNotes', 'Additional findings / notes', { rows: 3 })}</div>
          </>
        )}
        {outcomeLibraryOpen && <OutcomeMeasureLibraryPanel onClose={() => setOutcomeLibraryOpen(false)} />}
      </div>
    );
  }

  if (section === 'ASSESSMENT')
    return (
      <div className="space-y-4">
        {group(
          'A.1 · Physical Therapy Diagnosis',
          field('diagnosis', 'Student-formulated PT diagnosis', {
            rows: 4,
            placeholder: 'Enter the clinical diagnosis formulated by the student…',
          })
        )}
        {group(
          'A.2 · PT Prognosis',
          field('prognosis', 'Student-formulated prognosis', {
            rows: 4,
            placeholder: 'Enter the prognosis formulated by the student…',
          })
        )}
        {group(
          'A.3 · Problem List (ICF)',
          <div className="space-y-3">
            {table('impairments', 'A.3.1 · Impairments', [
              { key: 'problem', label: 'Problem / finding' },
              { key: 'priority', label: 'Priority', type: 'number' },
            ])}
            {table('activityLimitations', 'A.3.2 · Activity Limitations', [
              { key: 'problem', label: 'Problem / finding' },
              { key: 'priority', label: 'Priority', type: 'number' },
            ])}
            {table('participationRestrictions', 'A.3.3 · Participation Restrictions', [
              { key: 'problem', label: 'Problem / finding' },
              { key: 'priority', label: 'Priority', type: 'number' },
            ])}
            <p className="text-[9px] text-slate-400">
              Add, remove, and order your own findings. APEX does not formulate clinical content.
            </p>
          </div>
        )}
        {group(
          'A.4 · Goals',
          <div className="space-y-3">
            {table('impairmentGoals', 'A.4.1 · Impairment-Level Goals', [
              { key: 'horizon', label: 'Horizon', type: 'select', options: ['STG', 'LTG'] },
              { key: 'goal', label: 'Goal statement' },
              { key: 'sessions', label: 'Sessions', type: 'number' },
              { key: 'measure', label: 'Measure / criterion' },
            ])}
            {table('activityGoals', 'A.4.2 · Activity-Level Goals', [
              { key: 'horizon', label: 'Horizon', type: 'select', options: ['STG', 'LTG'] },
              { key: 'goal', label: 'Goal statement' },
              { key: 'sessions', label: 'Sessions', type: 'number' },
              { key: 'measure', label: 'Measure / criterion' },
            ])}
            {table('participationGoals', 'A.4.3 · Participation-Level Goals', [
              { key: 'horizon', label: 'Horizon', type: 'select', options: ['STG', 'LTG'] },
              { key: 'goal', label: 'Goal statement' },
              { key: 'sessions', label: 'Sessions', type: 'number' },
              { key: 'measure', label: 'Measure / criterion' },
            ])}
            <p className="text-[9px] text-slate-400">
              Goals must be manually added, edited, removed, and rearranged by the student.
            </p>
          </div>
        )}
        <div className="rounded-xl bg-amber-50 p-3 text-[10px] leading-5 text-amber-900">
          <b>Clinical responsibility:</b> diagnosis, prognosis, problem list, and goals are authored by the student. No
          generated suggestions are provided.
        </div>
      </div>
    );

  return (
    <div className="space-y-4">
      {group(
        'P.1 · Plan of Care',
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {field('frequency', 'Frequency', { placeholder: 'e.g. 3× / week' })}
            {field('duration', 'Duration', { placeholder: 'e.g. 6 weeks' })}
            {field('plannedSessions', 'Planned sessions', { type: 'number', min: 1 })}
          </div>
          <div className="mt-3">{field('notes', 'Plan notes', { rows: 3 })}</div>
        </>
      )}
      {group(
        'P.2 · PT Interventions',
        table('interventions', 'Intervention plan', [
          { key: 'interventionName', label: 'Intervention name' },
          { key: 'bodyRegion', label: 'Body region' },
          { key: 'patientPosition', label: 'Patient position' },
          { key: 'intensity', label: 'Intensity' },
          { key: 'duration', label: 'Duration' },
          { key: 'repetitions', label: 'Repetitions', type: 'number' },
          { key: 'sets', label: 'Sets', type: 'number' },
          { key: 'otherParameters', label: 'Other parameters' },
        ])
      )}
      {group(
        'P.3 · Home Exercise Program',
        table('homeExerciseProgram', 'Home exercise program', [
          { key: 'exercise', label: 'Exercise' },
          { key: 'dosage', label: 'Dosage' },
          { key: 'frequency', label: 'Frequency' },
          { key: 'instructions', label: 'Instructions' },
        ])
      )}
      {group(
        'P.4 · Patient / Caregiver Education',
        table('education', 'Education plan', [
          { key: 'topic', label: 'Topic' },
          { key: 'recipient', label: 'Recipient' },
          { key: 'method', label: 'Method' },
          { key: 'responseNotes', label: 'Notes' },
        ])
      )}
      {group(
        'P.5 · Additional Recommendations',
        table('recommendations', 'Recommendations', [
          { key: 'recommendation', label: 'Recommendation' },
          { key: 'rationale', label: 'Student-authored rationale' },
          { key: 'followUp', label: 'Follow-up' },
        ])
      )}
    </div>
  );
}
