import { useState } from 'react';

export interface SectionProgress {
  id: 'DEMOGRAPHICS' | 'SUBJECTIVE' | 'OBJECTIVE' | 'ASSESSMENT' | 'PLAN';
  stepNumber: number;
  shortCode: string;
  title: string;
  completed: number;
  total: number;
  missingLabels: string[];
}

export interface AssessmentProgressResult {
  completedCount: number;
  totalCount: number;
  percentage: number;
  sections: SectionProgress[];
}

function isFilled(v: unknown): boolean {
  if (v === null || v === undefined) return false;
  if (typeof v === 'number') return !Number.isNaN(v);
  if (typeof v === 'boolean') return true;
  if (typeof v === 'string') return v.trim().length > 0;
  return false;
}

function hasFilledRow(arr: unknown, keyCheck?: (row: Record<string, any>) => boolean): boolean {
  if (!Array.isArray(arr)) return false;
  return arr.some((row) => {
    if (!row || typeof row !== 'object') return false;
    if (keyCheck) return keyCheck(row);
    return Object.entries(row).some(([k, val]) => k !== 'id' && isFilled(val));
  });
}

function evalChecks(checks: Array<[string, boolean]>): {
  completed: number;
  total: number;
  missingLabels: string[];
} {
  let completed = 0;
  const missingLabels: string[] = [];
  for (const [label, ok] of checks) {
    if (ok) completed += 1;
    else missingLabels.push(label);
  }
  return { completed, total: checks.length, missingLabels };
}

export function computeAssessmentProgress(
  demographics: Record<string, any> = {},
  notes: Record<string, any> = {},
): AssessmentProgressResult {
  const s = notes.SUBJECTIVE ?? {};
  const o = notes.OBJECTIVE ?? {};
  const a = notes.ASSESSMENT ?? {};
  const p = notes.PLAN ?? {};

  const cc = s.chiefComplaint ?? {};
  const sr = o.systemsReview ?? {};
  const obs = o.observation ?? {};
  const palp = o.palpation ?? {};

  const demoRes = evalChecks([
    ['Patient Name', isFilled(demographics.fullName)],
    ['Sex', isFilled(demographics.sex)],
    ['Date of Birth', isFilled(demographics.dateOfBirth)],
    ['Date of Evaluation', isFilled(demographics.dateOfEvaluation)],
  ]);

  const hpiFilled =
    typeof s.hpi === 'string'
      ? isFilled(s.hpi)
      : Boolean(
          s.hpi &&
            typeof s.hpi === 'object' &&
            Object.entries(s.hpi).some(([k, val]) => k !== 'id' && isFilled(val)),
        );

  const subRes = evalChecks([
    ['Chief Complaint', isFilled(cc.text)],
    ['History of Present Illness', hpiFilled],
    ['Patient Goals', isFilled(s.patientGoals)],
    ['Prior Level of Function', isFilled(s.priorLevelFunction)],
    ['Current Level of Function', isFilled(s.currentLevelFunction)],
  ]);

  const hasVitalValue = hasFilledRow(o.vitals, (row) => isFilled(row.value));
  const hasOiEntry =
    isFilled(obs.ambulatoryStatus) ||
    isFilled(obs.bodyType) ||
    isFilled(obs.posturalGaitDeviations) ||
    (Array.isArray(obs.posturalFindings) && obs.posturalFindings.some(isFilled)) ||
    isFilled(obs.gaitDeviation) ||
    isFilled(obs.gaitDeviationRemarks) ||
    isFilled(obs.swelling) ||
    isFilled(obs.swellingRemarks) ||
    isFilled(obs.scar) ||
    isFilled(obs.scarRemarks) ||
    isFilled(obs.wounds) ||
    isFilled(obs.woundsRemarks) ||
    isFilled(obs.scarsWounds) ||
    isFilled(obs.atrophy) ||
    isFilled(obs.atrophyRemarks) ||
    isFilled(obs.assistiveDevices) ||
    isFilled(obs.assistiveDevicesRemarks) ||
    isFilled(obs.orthoses) ||
    isFilled(obs.orthosesRemarks) ||
    hasFilledRow(obs.otherFindings) ||
    isFilled(obs.notes);

  const objRes = evalChecks([
    ['Cardiovascular / Pulmonary Status', isFilled(sr.cardiovascularStatus)],
    ['Vital Signs (at least 1 reading)', hasVitalValue],
    ['Integumentary Status', isFilled(sr.integumentaryStatus)],
    ['Musculoskeletal Status', isFilled(sr.musculoskeletalStatus)],
    ['Height (Ht)', isFilled(sr.heightCm)],
    ['Weight (Wt)', isFilled(sr.weightKg)],
    ['Neuromuscular Status', isFilled(sr.neuromuscularStatus)],
    ['Observational Inspection (OI)', hasOiEntry],
    ['Palpation · Temperature', isFilled(palp.temperature)],
    ['ROM (at least 1 entry)', hasFilledRow(o.rom)],
    ['MMT (at least 1 entry)', hasFilledRow(o.mmt)],
  ]);

  const hasProblem =
    hasFilledRow(a.impairments) ||
    hasFilledRow(a.activityLimitations) ||
    hasFilledRow(a.participationRestrictions);

  const assRes = evalChecks([
    ['PT Diagnosis', isFilled(a.diagnosis)],
    ['PT Prognosis', isFilled(a.prognosis)],
    ['Problem List (ICF)', hasProblem],
    [
      'Clinical Goals (at least 1)',
      hasFilledRow(a.impairmentGoals) ||
        hasFilledRow(a.activityGoals) ||
        hasFilledRow(a.participationGoals) ||
        hasFilledRow(a.goals),
    ],
  ]);

  const planRes = evalChecks([
    ['Plan Frequency', isFilled(p.frequency)],
    ['Plan Duration', isFilled(p.duration)],
    ['Planned Sessions', isFilled(p.plannedSessions)],
    ['PT Interventions (at least 1)', hasFilledRow(p.interventions)],
  ]);

  const sections: SectionProgress[] = [
    { id: 'DEMOGRAPHICS', stepNumber: 1, shortCode: '01', title: 'Demographics', ...demoRes },
    { id: 'SUBJECTIVE', stepNumber: 2, shortCode: '02', title: 'Subjective', ...subRes },
    { id: 'OBJECTIVE', stepNumber: 3, shortCode: '03', title: 'Objective', ...objRes },
    { id: 'ASSESSMENT', stepNumber: 4, shortCode: '04', title: 'Assessment', ...assRes },
    { id: 'PLAN', stepNumber: 5, shortCode: '05', title: 'Plan', ...planRes },
  ];

  const completedCount = sections.reduce((sum, sec) => sum + sec.completed, 0);
  const totalCount = sections.reduce((sum, sec) => sum + sec.total, 0);
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return { completedCount, totalCount, percentage, sections };
}

export function AssessmentProgressRing({
  progress,
  onSelectSection,
  theme = 'dark',
}: {
  progress: AssessmentProgressResult;
  onSelectSection?: (sec: SectionProgress) => void;
  theme?: 'dark' | 'light';
}) {
  const [expanded, setExpanded] = useState(false);

  const size = 56;
  const strokeWidth = 5.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress.percentage / 100) * circumference;

  const ringColor =
    progress.percentage === 100
      ? '#10B981'
      : progress.percentage >= 50
        ? '#4B95A9'
        : progress.percentage > 0
          ? '#F5B301'
          : '#FF4D4D';

  const isDark = theme === 'dark';

  return (
    <div className="relative">
      <div
        className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2 transition ${
          isDark
            ? 'border-apex-teal/35 bg-apex-navy/65 text-white shadow-sm'
            : 'border-slate-200 bg-white text-apex-navy shadow-sm'
        }`}
      >
        <div
          className="relative grid shrink-0 place-items-center"
          style={{ width: size, height: size }}
          role="progressbar"
          aria-valuenow={progress.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Mandatory fields completion: ${progress.percentage}%`}
        >
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={isDark ? 'rgba(255,255,255,0.16)' : '#E2E8F0'}
              strokeWidth={strokeWidth}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <span
            className={`absolute text-[11px] font-extrabold tracking-tight ${
              isDark ? 'text-white' : 'text-apex-navy'
            }`}
          >
            {progress.percentage}%
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold">Mandatory Progress</span>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className={`rounded-full px-2 py-0.5 text-[9px] font-bold transition ${
                isDark
                  ? 'bg-white/15 text-slate-100 hover:bg-white/25'
                  : 'bg-apex-wash text-apex-blue hover:bg-slate-200'
              }`}
            >
              {expanded ? 'Hide details' : 'Details'}
            </button>
          </div>
          <div
            className={`mt-0.5 text-[10px] ${
              isDark ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {progress.completedCount} of {progress.totalCount} mandatory fields completed
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {progress.sections.map((sec) => {
              const complete = sec.completed === sec.total;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => onSelectSection?.(sec)}
                  title={
                    complete
                      ? `${sec.title}: Complete (${sec.completed}/${sec.total})`
                      : `${sec.title}: Missing ${sec.missingLabels.join(', ')}`
                  }
                  className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold transition ${
                    complete
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : isDark
                        ? 'bg-white/10 text-slate-200 hover:bg-white/20'
                        : 'bg-slate-100 text-apex-navy hover:bg-apex-wash'
                  } ${!isDark && complete ? '!bg-emerald-100 !text-emerald-800' : ''}`}
                >
                  {sec.shortCode} {sec.completed}/{sec.total}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-4 text-apex-navy shadow-lg">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[11px] font-bold text-apex-navy">
              Mandatory Field Checklist Across Sections ({progress.percentage}%)
            </span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="text-[10px] font-bold text-slate-400 hover:text-apex-navy"
            >
              Close
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {progress.sections.map((sec) => {
              const complete = sec.completed === sec.total;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    onSelectSection?.(sec);
                    setExpanded(false);
                  }}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    complete
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-[#FF4D4D]/40 bg-[#FF4D4D]/5 hover:border-[#FF4D4D]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold text-apex-navy">
                      {sec.shortCode} {sec.title}
                    </span>
                    <span
                      className={`text-[9px] font-extrabold ${
                        complete ? 'text-emerald-700' : 'text-[#FF4D4D]'
                      }`}
                    >
                      {sec.completed}/{sec.total}
                    </span>
                  </div>
                  {complete ? (
                    <div className="mt-1 text-[9px] font-semibold text-emerald-700">
                      All mandatory fields complete
                    </div>
                  ) : (
                    <div className="mt-1 text-[9px] leading-3.5 text-[#FF4D4D]">
                      Missing: {sec.missingLabels.join(', ')}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
