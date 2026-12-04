import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CIVIL_STATUS_OPTIONS,
  NATIONALITIES_LIST,
  PATIENT_TYPE_OPTIONS,
  SIDE_OPTIONS,
} from '@apex/shared';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Icon } from '../components/Icons';
import { Avatar } from '../components/AppShell';
import { useToast } from '../components/Toast';
import { ClinicalSectionEditor } from '../components/ClinicalSectionEditor';
import { RevisionHistory } from '../components/RevisionHistory';
import {
  AssessmentProgressRing,
  computeAssessmentProgress,
} from '../components/AssessmentProgressRing';
import { ExportablePatient, exportPatientRecordToPdf } from '../lib/exportPatientPdf';
import { Empty, Error, Loading } from './Dashboard';

type Patient = {
  id: string;
  patientCode: string;
  fullName: string;
  dateOfBirth: string | null;
  medicalDiagnosis: string | null;
  dateOfEvaluation: string | null;
  updatedAt?: string;
  soapNotes: {
    id: string;
    section: string;
    status: string;
    content: any;
    updatedAt?: string;
    reviewComment?: string | null;
  }[];
};

type SearchField = 'all' | 'name' | 'dob' | 'id';
type SortField = 'name' | 'visitDate';
type SortDir = 'asc' | 'desc';

function dobSearchVariants(dob: string | null | undefined): string[] {
  if (!dob) return [];
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return [String(dob).toLowerCase()];
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const pad = (n: number) => String(n).padStart(2, '0');
  const isoLocal = `${y}-${pad(m)}-${pad(day)}`;
  const isoUtc = d.toISOString().slice(0, 10);
  const slashUs = `${pad(m)}/${pad(day)}/${y}`;
  const slashShort = `${m}/${day}/${y}`;
  const dashUs = `${pad(m)}-${pad(day)}-${y}`;
  const longPh = d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
  const fullMonth = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  return [isoLocal, isoUtc, slashUs, slashShort, dashUs, longPh, fullMonth].map((s) => s.toLowerCase());
}

function formatDobDisplay(dob: string | null | undefined): string {
  if (!dob) return '—';
  const d = new Date(dob.length === 10 ? `${dob}T12:00:00` : dob);
  if (Number.isNaN(d.getTime())) return dob;
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

type PatientDraft = {
  id: string;
  currentStep: number;
  form: Record<string, string>;
  notes: Record<string, any>;
  updatedAt: string;
};

const labels: Record<string, string> = {
  DRAFT: 'Draft',
  IN_PROGRESS: 'In Progress',
  SUBMITTED_FOR_REVIEW: 'Submitted for Review',
  RETURNED_FOR_REVISION: 'Returned for Revision',
  COMPLETED: 'Completed',
};

const colors: Record<string, string> = {
  DRAFT: 'bg-slate-100 text-slate-600',
  IN_PROGRESS: 'bg-amber-100 text-amber-800',
  SUBMITTED_FOR_REVIEW: 'bg-sky-100 text-sky-800',
  RETURNED_FOR_REVISION: 'bg-rose-100 text-rose-700',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
};

function hasMeaningfulData(value: unknown, keyName?: string): boolean {
  if (value === null || value === undefined || value === '') return false;
  if (typeof value === 'boolean') return true;
  if (typeof value === 'number') return !Number.isNaN(value);
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) {
    if (keyName === 'familyHealthHx') {
      return value.some(
        (row: any) =>
          row &&
          (row.patient === '+' ||
            row.paternal === '+' ||
            row.maternal === '+' ||
            Boolean(String(row.notes ?? '').trim())),
      );
    }
    return value.some((item) => hasMeaningfulData(item));
  }
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).some(
      ([k, v]) => k !== 'id' && hasMeaningfulData(v, k),
    );
  }
  return false;
}

function countMeaningfulFields(sectionContent: unknown): number {
  if (!sectionContent || typeof sectionContent !== 'object') return 0;
  return Object.entries(sectionContent as Record<string, unknown>).filter(
    ([k, v]) => k !== 'id' && hasMeaningfulData(v, k),
  ).length;
}

export function Patients() {
  const [searchParams] = useSearchParams();
  const initialQ = searchParams.get('q') ?? '';
  const [search, setSearch] = useState(initialQ);
  useEffect(() => {
    setSearch(searchParams.get('q') ?? '');
  }, [searchParams]);
  const [filterBy, setFilterBy] = useState<SearchField>('all');
  const [sortBy, setSortBy] = useState<SortField>('visitDate');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const nav = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const { user } = useAuth();
  const isStudent = user?.role === 'STUDENT';

  function handleColumnSort(field: SortField) {
    if (sortBy === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
  }

  const trimmedSearch = search.trim();
  const q = useQuery({
    queryKey: ['patients', trimmedSearch, filterBy, sortBy, sortDir],
    queryFn: () => {
      const params = new URLSearchParams();
      if (trimmedSearch) params.set('q', trimmedSearch);
      if (filterBy !== 'all') params.set('field', filterBy);
      params.set('sortBy', sortBy);
      params.set('sortDir', sortDir);
      const qs = params.toString();
      return api<Patient[]>(`/patients${qs ? `?${qs}` : ''}`);
    },
  });

  const draftsQ = useQuery({
    queryKey: ['patient-drafts'],
    queryFn: () => api<PatientDraft[]>('/patient-drafts'),
    enabled: isStudent,
  });

  const sortFactor = sortDir === 'asc' ? 1 : -1;

  const filteredDrafts = (draftsQ.data ?? [])
    .filter((d) => {
      if (!trimmedSearch) return true;
      const term = trimmedSearch.toLowerCase();
      const matchName = String(d.form?.fullName ?? '').toLowerCase().includes(term);
      const matchId =
        String(d.id ?? '').toLowerCase().includes(term) || 'draft'.includes(term);
      const dobRaw = d.form?.dateOfBirth ? `${d.form.dateOfBirth}T12:00:00` : null;
      const matchDob =
        String(d.form?.dateOfBirth ?? '').toLowerCase().includes(term) ||
        dobSearchVariants(dobRaw).some((v) => v.includes(term));

      if (filterBy === 'name') return matchName;
      if (filterBy === 'id') return matchId;
      if (filterBy === 'dob') return matchDob;
      return matchName || matchId || matchDob;
    })
    .sort((a, b) => {
      if (sortBy === 'name') {
        const na = a.form?.fullName?.trim() || 'Untitled Draft Record';
        const nb = b.form?.fullName?.trim() || 'Untitled Draft Record';
        return na.localeCompare(nb, undefined, { sensitivity: 'base' }) * sortFactor;
      }
      const va = a.form?.dateOfEvaluation
        ? new Date(`${a.form.dateOfEvaluation}T12:00:00`).getTime()
        : new Date(a.updatedAt).getTime();
      const vb = b.form?.dateOfEvaluation
        ? new Date(`${b.form.dateOfEvaluation}T12:00:00`).getTime()
        : new Date(b.updatedAt).getTime();
      return ((va || 0) - (vb || 0)) * sortFactor;
    });

  const sortedPatients = [...(q.data ?? [])].sort((a, b) => {
    if (sortBy === 'name') {
      return (
        String(a.fullName ?? '').localeCompare(String(b.fullName ?? ''), undefined, {
          sensitivity: 'base',
        }) * sortFactor
      );
    }
    const ta = new Date(a.dateOfEvaluation ?? a.updatedAt ?? 0).getTime() || 0;
    const tb = new Date(b.dateOfEvaluation ?? b.updatedAt ?? 0).getTime() || 0;
    return (ta - tb) * sortFactor;
  });

  const totalCount = sortedPatients.length + filteredDrafts.length;

  const [exportingId, setExportingId] = useState<string | null>(null);

  async function deleteDraft(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    try {
      await api(`/patient-drafts/${id}`, { method: 'DELETE' });
      await qc.invalidateQueries({ queryKey: ['patient-drafts'] });
      toast('Draft discarded.');
    } catch (err: any) {
      toast(err.message || 'Could not discard draft', 'error');
    }
  }

  async function exportRowPdf(e: React.MouseEvent, patientId: string) {
    e.stopPropagation();
    setExportingId(patientId);
    try {
      const full = await api<ExportablePatient>(`/patients/${patientId}`);
      const filename = exportPatientRecordToPdf(full, user ?? undefined);
      toast(`Exported ${filename}`);
    } catch (err: any) {
      toast(err.message || 'Could not export patient record to PDF', 'error');
    } finally {
      setExportingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Patient records</h2>
          <p className="mt-1 text-[11px] text-slate-300">
            Your clinical documentation and saved drafts, organized in one place.
          </p>
        </div>
        {isStudent && (
          <Link to="/patients/new" className="apex-btn-primary px-5 py-2.5 text-xs">
            <Icon name="plus" size={15} />
            New patient record
          </Link>
        )}
      </div>

      <div className="apex-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <span className="text-xs font-bold text-apex-navy">
            {q.isLoading ? '—' : totalCount} record{totalCount === 1 ? '' : 's'}
            {filteredDrafts.length > 0 && (
              <span className="ml-2 text-[10px] font-semibold text-slate-400">
                ({filteredDrafts.length} Draft{filteredDrafts.length === 1 ? '' : 's'})
              </span>
            )}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter patient records by"
              className="apex-input w-auto rounded-full px-3.5 py-2 text-[11px] font-semibold text-apex-navy"
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value as SearchField)}
            >
              <option value="all">All fields</option>
              <option value="name">Name</option>
              <option value="dob">Date of birth</option>
              <option value="id">Patient ID</option>
            </select>

            {filterBy === 'dob' && (
              <input
                type="date"
                aria-label="Pick date of birth"
                className="apex-input w-auto rounded-full px-3 py-1.5 text-[11px]"
                value={/^\d{4}-\d{2}-\d{2}$/.test(search) ? search : ''}
                onChange={(e) => setSearch(e.target.value)}
              />
            )}

            <div className="relative">
              <Icon
                name="search"
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                aria-label="Search patient records"
                className="apex-input w-64 rounded-full pl-9 pr-8 sm:w-72"
                placeholder={
                  filterBy === 'name'
                    ? 'Search by patient name…'
                    : filterBy === 'dob'
                      ? 'Search DOB (YYYY-MM-DD or May 12, 2005)…'
                      : filterBy === 'id'
                        ? 'Search by patient ID (e.g. PT-0001)…'
                        : 'Search by name, date of birth, or ID…'
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-apex-navy"
                >
                  <Icon name="close" size={13} />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 p-1">
              <span className="pl-2 text-[10px] font-bold text-slate-400">Sort:</span>
              <select
                aria-label="Sort patient records by"
                className="bg-transparent px-1.5 py-1 text-[11px] font-bold text-apex-navy outline-none"
                value={sortBy}
                onChange={(e) => {
                  const nextField = e.target.value as SortField;
                  setSortBy(nextField);
                  setSortDir(nextField === 'name' ? 'asc' : 'desc');
                }}
              >
                <option value="visitDate">Date of visit</option>
                <option value="name">Name</option>
              </select>
              <button
                type="button"
                aria-label={`Sort direction: ${sortDir === 'asc' ? 'Ascending' : 'Descending'}`}
                onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-apex-navy shadow-sm transition hover:bg-apex-wash"
                title={
                  sortBy === 'name'
                    ? sortDir === 'asc'
                      ? 'Ascending (A to Z)'
                      : 'Descending (Z to A)'
                    : sortDir === 'asc'
                      ? 'Ascending (Oldest first)'
                      : 'Descending (Newest first)'
                }
              >
                <span>{sortDir === 'asc' ? '↑' : '↓'}</span>
                <span>
                  {sortBy === 'name'
                    ? sortDir === 'asc'
                      ? 'A–Z'
                      : 'Z–A'
                    : sortDir === 'asc'
                      ? 'Oldest'
                      : 'Newest'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {q.isLoading ? (
          <Loading />
        ) : q.error ? (
          <Error text="Could not load patient records." />
        ) : !q.data?.length && !filteredDrafts.length ? (
          <Empty
            title={trimmedSearch ? 'No matching patients' : 'No patient records yet'}
            text={
              trimmedSearch
                ? 'Try another patient name, date of birth (e.g. 2005-05-12), or patient ID.'
                : 'Create a new patient record to start the eight-step documentation workflow.'
            }
            action={
              trimmedSearch ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setFilterBy('all');
                  }}
                  className="apex-btn-ghost px-4 py-2 text-[10px]"
                >
                  Clear search
                </button>
              ) : isStudent ? (
                <Link className="apex-btn-primary px-4 py-2 text-[10px]" to="/patients/new">
                  Create patient
                </Link>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="hidden grid-cols-[1.4fr_.85fr_1fr_.8fr_.75fr] gap-4 bg-slate-50 px-5 py-3 text-[9px] font-bold uppercase tracking-wider text-slate-400 sm:grid">
              <button
                type="button"
                onClick={() => handleColumnSort('name')}
                className={`flex items-center gap-1 text-left uppercase transition hover:text-apex-navy ${
                  sortBy === 'name' ? 'text-apex-navy' : ''
                }`}
              >
                <span>Patient</span>
                <span aria-hidden="true">
                  {sortBy === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </button>
              <span>Date of Birth</span>
              <span>Diagnosis</span>
              <span>Documentation</span>
              <button
                type="button"
                onClick={() => handleColumnSort('visitDate')}
                className={`flex items-center gap-1 text-left uppercase transition hover:text-apex-navy ${
                  sortBy === 'visitDate' ? 'text-apex-navy' : ''
                }`}
              >
                <span>Date of Visit</span>
                <span aria-hidden="true">
                  {sortBy === 'visitDate' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {filteredDrafts.map((d) => {
                const draftName = d.form?.fullName?.trim() || 'Untitled Draft Record';
                const draftDx = d.form?.medicalDiagnosis?.trim() || '—';
                const draftDob = formatDobDisplay(d.form?.dateOfBirth);
                const draftVisitDate = d.form?.dateOfEvaluation
                  ? new Date(`${d.form.dateOfEvaluation}T12:00:00`)
                  : new Date(d.updatedAt);
                return (
                  <div
                    key={d.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => nav(`/patients/new?draft=${d.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') nav(`/patients/new?draft=${d.id}`);
                    }}
                    className="grid w-full cursor-pointer grid-cols-1 gap-2 px-4 py-4 text-left transition hover:bg-slate-50 sm:grid-cols-[1.4fr_.85fr_1fr_.8fr_.75fr] sm:items-center sm:gap-4 sm:px-5"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        size="small"
                        user={{
                          fullName: draftName,
                          firstName: draftName.split(' ')[0],
                          lastName: draftName.split(' ').at(-1),
                        }}
                      />
                      <div>
                        <div className="text-xs font-bold text-apex-navy">{draftName}</div>
                        <div className="mt-1 text-[9px] text-slate-400">
                          Draft · Step {String(d.currentStep || 1).padStart(2, '0')} of 08
                        </div>
                      </div>
                    </div>
                    <div className="pl-11 text-[10px] text-slate-500 sm:pl-0">{draftDob}</div>
                    <div className="pl-11 text-[10px] text-slate-500 sm:pl-0">{draftDx}</div>
                    <div className="pl-11 sm:pl-0">
                      <span className={`apex-chip ${colors.DRAFT}`}>Draft</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pl-11 text-[10px] text-slate-500 sm:pl-0">
                      <span>
                        {draftVisitDate.toLocaleDateString('en-PH', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => deleteDraft(e, d.id)}
                        className="rounded-lg px-2 py-1 text-[9px] font-bold text-rose-600 transition hover:bg-rose-50"
                        title="Discard draft"
                      >
                        Discard
                      </button>
                    </div>
                  </div>
                );
              })}

              {sortedPatients.map((p) => {
                const sub = p.soapNotes.find((n) => n.section === 'SUBJECTIVE');
                return (
                  <div
                    key={p.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => nav(`/patients/${p.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') nav(`/patients/${p.id}`);
                    }}
                    className="grid w-full cursor-pointer grid-cols-1 gap-2 px-4 py-4 text-left transition hover:bg-slate-50 sm:grid-cols-[1.4fr_.85fr_1fr_.8fr_.75fr] sm:items-center sm:gap-4 sm:px-5"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        size="small"
                        user={{
                          fullName: p.fullName,
                          firstName: p.fullName.split(' ')[0],
                          lastName: p.fullName.split(' ').at(-1),
                        }}
                      />
                      <div>
                        <div className="text-xs font-bold text-apex-navy">{p.fullName}</div>
                        <div className="mt-1 text-[9px] text-slate-400">{p.patientCode}</div>
                      </div>
                    </div>
                    <div className="pl-11 text-[10px] text-slate-500 sm:pl-0">
                      {formatDobDisplay(p.dateOfBirth)}
                    </div>
                    <div className="pl-11 text-[10px] text-slate-500 sm:pl-0">
                      {p.medicalDiagnosis || '—'}
                    </div>
                    <div className="pl-11 sm:pl-0">
                      <span className={`apex-chip ${colors[sub?.status ?? 'DRAFT']}`}>
                        {labels[sub?.status ?? 'DRAFT']}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pl-11 text-[10px] text-slate-500 sm:pl-0">
                      <span>
                        {p.dateOfEvaluation
                          ? new Date(p.dateOfEvaluation).toLocaleDateString('en-PH', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : '—'}
                      </span>
                      <button
                        type="button"
                        disabled={exportingId === p.id}
                        onClick={(e) => exportRowPdf(e, p.id)}
                        className="rounded-lg px-2 py-1 text-[9px] font-bold text-apex-teal transition hover:bg-apex-wash disabled:opacity-50"
                        title="Export patient record to PDF"
                      >
                        {exportingId === p.id ? 'Exporting…' : 'Export PDF'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

type DemographicField = {
  key: string;
  label: string;
  type: 'text' | 'date' | 'tel' | 'select';
  options?: readonly string[];
  requiredMark?: boolean;
  wide?: boolean;
};

const DEMOGRAPHIC_FIELDS: DemographicField[] = [
  { key: 'fullName', label: 'Patient Name', type: 'text', requiredMark: true, wide: true },
  {
    key: 'sex',
    label: 'Sex',
    type: 'select',
    options: ['Female', 'Male', 'Intersex', 'Prefer not to say'],
    requiredMark: true,
  },
  { key: 'dateOfBirth', label: 'Date of Birth', type: 'date', requiredMark: true },
  { key: 'address', label: 'Address', type: 'text', wide: true },
  { key: 'nationality', label: 'Nationality', type: 'select', options: NATIONALITIES_LIST },
  { key: 'language', label: 'Language', type: 'text' },
  { key: 'civilStatus', label: 'Civil Status', type: 'select', options: CIVIL_STATUS_OPTIONS },
  { key: 'contactNumber', label: 'Contact Number', type: 'tel' },
  { key: 'occupation', label: 'Occupation', type: 'text' },
  { key: 'handedness', label: 'Handedness', type: 'select', options: SIDE_OPTIONS },
  { key: 'religion', label: 'Religion', type: 'text' },
  {
    key: 'typeOfPatient',
    label: 'Type of Patient',
    type: 'select',
    options: PATIENT_TYPE_OPTIONS,
  },
  { key: 'referringPhysician', label: 'Referring Physician', type: 'text' },
  { key: 'referringDate', label: 'Referring Date', type: 'date' },
  { key: 'rehabilitationPhysician', label: 'Rehabilitation Physician', type: 'text' },
  { key: 'dateOfEvaluation', label: 'Date of Evaluation', type: 'date', requiredMark: true },
  { key: 'medicalDiagnosis', label: 'Medical Diagnosis', type: 'text', wide: true },
];

const EMPTY_NOTES = () => ({
  SUBJECTIVE: {},
  OBJECTIVE: {},
  ASSESSMENT: {},
  PLAN: {},
});

const STEP_NAMES = [
  'New Patient Record',
  'Demographics',
  'Subjective',
  'Objective',
  'Assessment',
  'Plan',
  'Review',
  'Save / Submit',
];

export function NewPatient() {
  const { user } = useAuth();
  if (user?.role !== 'STUDENT') return <Navigate to="/patients" replace />;
  return <NewPatientWizard />;
}

function NewPatientWizard() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const draftParam = searchParams.get('draft');
  const toast = useToast();

  const [form, setForm] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);
  const [notes, setNotes] = useState<Record<string, any>>(EMPTY_NOTES);
  const [draftLoading, setDraftLoading] = useState(Boolean(draftParam));
  const [draftState, setDraftState] = useState('Fresh patient form · autosave ready');
  const [finalizing, setFinalizing] = useState(false);

  const draftId = useRef<string | null>(null);
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftSaveInFlight = useRef<Promise<any> | null>(null);

  useEffect(() => {
    let alive = true;
    if (!draftParam) {
      draftId.current = null;
      setForm({});
      setNotes(EMPTY_NOTES());
      setStep(1);
      setError('');
      setDraftLoading(false);
      setDraftState('Fresh patient form · autosave ready');
      return () => {
        alive = false;
      };
    }

    setDraftLoading(true);
    setDraftState('Loading saved draft…');
    api<PatientDraft>(`/patient-drafts/${encodeURIComponent(draftParam)}`)
      .then((d) => {
        if (!alive) return;
        draftId.current = d.id;
        setForm(d.form ?? {});
        setNotes(d.notes ?? EMPTY_NOTES());
        setStep(d.currentStep || 1);
        setDraftState('Draft restored · autosaving');
      })
      .catch(() => {
        if (!alive) return;
        draftId.current = null;
        setDraftState('Draft not found · started fresh form');
      })
      .finally(() => {
        if (alive) setDraftLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [draftParam]);

  const hasProgress =
    step >= 2 || hasMeaningfulData(form) || hasMeaningfulData(notes);

  useEffect(() => {
    if (draftLoading || finalizing || !hasProgress) return;
    if (draftTimer.current) clearTimeout(draftTimer.current);
    setDraftState('Saving draft…');
    draftTimer.current = setTimeout(() => {
      const payload = {
        ...(draftId.current ? { id: draftId.current } : {}),
        form,
        notes,
        currentStep: step,
      };
      draftSaveInFlight.current = api<PatientDraft>('/patient-drafts', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
        .then((d) => {
          draftId.current = d.id;
          qc.invalidateQueries({ queryKey: ['patient-drafts'] });
          setDraftState(
            `Draft saved ${new Date(d.updatedAt).toLocaleTimeString('en-PH', {
              hour: 'numeric',
              minute: '2-digit',
            })}`,
          );
        })
        .catch(() => setDraftState('Autosave failed · check connection'))
        .finally(() => {
          draftSaveInFlight.current = null;
        });
    }, 700);
    return () => {
      if (draftTimer.current) clearTimeout(draftTimer.current);
    };
  }, [form, notes, step, draftLoading, finalizing, hasProgress, qc]);

  const put = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const note = (k: string, v: any) => setNotes((n) => ({ ...n, [k]: v }));

  const age = form.dateOfBirth
    ? Math.floor(
        (Date.now() - new Date(`${form.dateOfBirth}T00:00:00`).getTime()) /
          (365.2425 * 86400000),
      )
    : '';

  async function saveAsDraftAndExit() {
    setBusy(true);
    setError('');
    if (draftTimer.current) clearTimeout(draftTimer.current);
    try {
      await draftSaveInFlight.current?.catch(() => undefined);
      const payload = {
        ...(draftId.current ? { id: draftId.current } : {}),
        form,
        notes,
        currentStep: step,
      };
      const saved = await api<PatientDraft>('/patient-drafts', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      draftId.current = saved.id;
      await qc.invalidateQueries({ queryKey: ['patient-drafts'] });
      toast('Saved to patient records as Draft.');
      nav('/patients');
    } catch (e: any) {
      setError(e.message || 'Could not save draft.');
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!form.fullName?.trim()) {
      setError('Enter Patient Name in Demographics before finalizing, or save as a Draft.');
      return;
    }
    setBusy(true);
    setFinalizing(true);
    setError('');
    if (draftTimer.current) clearTimeout(draftTimer.current);
    try {
      await draftSaveInFlight.current?.catch(() => undefined);
      const toIso = (v: string) => (v ? new Date(`${v}T12:00:00`).toISOString() : undefined);
      const data = await api<Patient>('/patients', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          dateOfBirth: toIso(form.dateOfBirth),
          referringDate: toIso(form.referringDate),
          dateOfEvaluation: toIso(form.dateOfEvaluation),
          initialNotes: notes,
        }),
      });
      if (draftId.current) {
        await api(`/patient-drafts/${draftId.current}`, { method: 'DELETE' }).catch(
          () => undefined,
        );
      }
      await qc.invalidateQueries({ queryKey: ['patients'] });
      await qc.invalidateQueries({ queryKey: ['patient-drafts'] });
      nav(`/patients/${data.id}`, { replace: true });
    } catch (e: any) {
      setError(e.message || 'Could not save patient record.');
      setFinalizing(false);
    } finally {
      setBusy(false);
    }
  }

  async function discardDraft() {
    if (!draftId.current) return;
    try {
      await api(`/patient-drafts/${draftId.current}`, { method: 'DELETE' });
      await qc.invalidateQueries({ queryKey: ['patient-drafts'] });
    } catch {
      // ignore if already removed
    }
    draftId.current = null;
    setForm({});
    setNotes(EMPTY_NOTES());
    setStep(1);
    setSearchParams({}, { replace: true });
    setDraftState('Fresh patient form · draft discarded');
    toast('Draft discarded.');
  }

  const reviewDemographicItems: { label: string; value: string; incomplete: boolean }[] = [
    { label: 'Patient Name', value: form.fullName?.trim() || '', incomplete: !form.fullName?.trim() },
    {
      label: 'Date of Birth / Age',
      value: form.dateOfBirth ? `${form.dateOfBirth} · ${age} years` : '',
      incomplete: !form.dateOfBirth,
    },
    { label: 'Sex', value: form.sex || '', incomplete: !form.sex },
    {
      label: 'Evaluation Date',
      value: form.dateOfEvaluation || '',
      incomplete: !form.dateOfEvaluation,
    },
    { label: 'Nationality', value: form.nationality || '', incomplete: !form.nationality },
    { label: 'Civil Status', value: form.civilStatus || '', incomplete: !form.civilStatus },
    {
      label: 'Type of Patient',
      value: form.typeOfPatient || '',
      incomplete: !form.typeOfPatient,
    },
    {
      label: 'Medical Diagnosis',
      value: form.medicalDiagnosis?.trim() || '',
      incomplete: !form.medicalDiagnosis?.trim(),
    },
  ];

  const soapSections: { key: 'SUBJECTIVE' | 'OBJECTIVE' | 'ASSESSMENT' | 'PLAN'; stepIndex: number }[] = [
    { key: 'SUBJECTIVE', stepIndex: 3 },
    { key: 'OBJECTIVE', stepIndex: 4 },
    { key: 'ASSESSMENT', stepIndex: 5 },
    { key: 'PLAN', stepIndex: 6 },
  ];

  const activeSoapKey =
    step >= 3 && step <= 6
      ? (['SUBJECTIVE', 'OBJECTIVE', 'ASSESSMENT', 'PLAN'] as const)[step - 3]
      : undefined;
  const assessmentProgress = computeAssessmentProgress(form, notes);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/patients"
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-apex-navy transition hover:bg-slate-100"
          >
            <Icon name="back" size={17} />
          </Link>
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">New patient record</h2>
            <p className="text-[11px] text-slate-300">
              Complete the eight-step examination and documentation flow. Jump to any section at any time.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={saveAsDraftAndExit}
          disabled={busy || draftLoading}
          className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[10px] font-bold text-white transition hover:bg-white/20 disabled:opacity-50"
        >
          Save as Draft
        </button>
      </div>

      <AssessmentProgressRing
        progress={assessmentProgress}
        theme="dark"
        onSelectSection={(sec) => setStep(sec.stepNumber)}
      />

      <div
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-apex-teal/40 bg-apex-teal/15 px-3.5 py-2 text-[10px] text-slate-100"
      >
        <span>
          <Icon name="check" size={13} className="mr-1.5 inline text-apex-teal" />
          {draftLoading ? 'Loading saved draft…' : draftState}
        </span>
        {draftId.current && (
          <button
            type="button"
            onClick={discardDraft}
            className="font-bold text-rose-300 underline hover:text-rose-200"
          >
            Discard draft
          </button>
        )}
      </div>

      {/* Direct Click Step Navigation — always retains numeric indicator + title */}
      <nav
        aria-label="Documentation sections"
        className="flex items-stretch gap-1.5 overflow-x-auto rounded-2xl bg-white p-2.5 shadow-sm"
      >
        {STEP_NAMES.map((label, i) => {
          const stepNumber = i + 1;
          const numStr = String(stepNumber).padStart(2, '0');
          const active = step === stepNumber;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setStep(stepNumber)}
              aria-current={active ? 'step' : undefined}
              className={`flex min-w-[82px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-center transition ${
                active
                  ? 'bg-apex-navy text-white shadow-sm'
                  : 'text-apex-blue hover:bg-apex-wash'
              }`}
            >
              <span
                className={`grid h-6 w-6 place-items-center rounded-full text-[9px] font-bold ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-apex-navy'
                }`}
              >
                {numStr}
              </span>
              <span className="text-[9px] font-bold leading-tight">
                {numStr} {label}
              </span>
            </button>
          );
        })}
      </nav>

      <section className="apex-card p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="section-number">{String(step).padStart(2, '0')}</span>
          <div>
            <h3 className="font-display text-xl font-semibold text-apex-navy">
              {String(step).padStart(2, '0')} {STEP_NAMES[step - 1]}
            </h3>
            <p className="text-[10px] text-slate-500">
              {step === 1
                ? 'Start a new standardized PT examination record.'
                : step === 2
                  ? 'Enter patient demographics and informant details.'
                  : step === 7
                    ? 'Review the draft summary. Incomplete sections are highlighted in red.'
                    : step === 8
                      ? 'Save the finalized patient record or keep it as a draft.'
                      : 'Document your own examination findings. APEX does not generate clinical content.'}
            </p>
          </div>
        </div>

        {step === 1 && (
          <div className="mt-6 rounded-2xl bg-apex-wash p-6">
            <div className="font-display text-2xl font-semibold text-apex-navy">
              Create a new patient chart
            </div>
            <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-600">
              Use the navigation bar above to jump directly to any section at any time. Incomplete
              fields will not block navigation and are highlighted on the Section 07 Review page.
              Auto-saved progress appears in Patient Records labeled as Draft.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[9px] font-bold text-apex-blue">
              <span className="apex-chip bg-white">02 Demographics</span>
              <span className="apex-chip bg-white">03–06 S · O · A · P</span>
              <span className="apex-chip bg-white">07 Draft Summary Review</span>
              <span className="apex-chip bg-white">Auto-saved Draft</span>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {DEMOGRAPHIC_FIELDS.map((field) => (
              <label key={field.key} className={`block ${field.wide ? 'sm:col-span-2' : ''}`}>
                <span className="apex-label">
                  {field.label}
                  {field.requiredMark ? ' *' : ''}
                </span>
                {field.type === 'select' ? (
                  <select
                    className="apex-input"
                    value={form[field.key] ?? ''}
                    onChange={(e) => put(field.key, e.target.value)}
                  >
                    <option value="">Select…</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    className="apex-input"
                    value={form[field.key] ?? ''}
                    onChange={(e) => put(field.key, e.target.value)}
                  />
                )}
              </label>
            ))}

            <label>
              <span className="apex-label">Age (derived from date of birth)</span>
              <input
                className="apex-input bg-slate-100"
                readOnly
                value={age !== '' && age >= 0 ? `${age} years` : ''}
              />
            </label>

            <div className="sm:col-span-2">
              <div className="mb-3 text-xs font-bold text-apex-navy">
                Informant details · optional block
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  ['informantName', 'Informant Name'],
                  ['informantRelationship', 'Relationship'],
                  ['informantReliability', 'Reliability'],
                ].map(([key, label]) => (
                  <label key={key}>
                    <span className="apex-label">{label}</span>
                    <input
                      className="apex-input"
                      value={form[key] ?? ''}
                      onChange={(e) => put(key, e.target.value)}
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {step >= 3 && step <= 6 && activeSoapKey && (
          <div className="mt-5">
            <ClinicalSectionEditor
              section={activeSoapKey}
              value={notes[activeSoapKey]}
              onChange={(v) => note(activeSoapKey, v)}
            />
          </div>
        )}

        {step === 7 && (
          <div className="mt-6 space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-apex-navy">
                  02 Demographics Summary
                </h4>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-[10px] font-bold text-apex-teal underline"
                >
                  Edit Demographics
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {reviewDemographicItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setStep(2)}
                    className={`rounded-xl border p-3 text-left transition ${
                      item.incomplete
                        ? 'border-[#FF4D4D] bg-[#FF4D4D]/10'
                        : 'border-slate-200 bg-apex-wash hover:border-apex-teal/50'
                    }`}
                  >
                    <div
                      className={`text-[9px] font-bold uppercase ${
                        item.incomplete ? 'text-[#FF4D4D]' : 'text-slate-400'
                      }`}
                    >
                      {item.label}
                    </div>
                    <div
                      className={`mt-1 text-xs font-semibold ${
                        item.incomplete ? 'text-[#FF4D4D]' : 'text-apex-navy'
                      }`}
                    >
                      {item.incomplete ? 'Incomplete' : item.value}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-apex-navy">
                03–06 SOAP Sections Summary
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {soapSections.map(({ key, stepIndex }) => {
                  const count = countMeaningfulFields(notes[key]);
                  const incomplete = count === 0;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStep(stepIndex)}
                      className={`rounded-xl border p-4 text-left transition ${
                        incomplete
                          ? 'border-[#FF4D4D] bg-[#FF4D4D]/10'
                          : 'border-slate-200 bg-white hover:border-apex-teal/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-bold ${
                            incomplete ? 'text-[#FF4D4D]' : 'text-apex-navy'
                          }`}
                        >
                          {String(stepIndex).padStart(2, '0')} {key}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                            incomplete
                              ? 'bg-[#FF4D4D]/15 text-[#FF4D4D]'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {incomplete ? 'Incomplete' : `${count} section${count === 1 ? '' : 's'} entered`}
                        </span>
                      </div>
                      <div
                        className={`mt-1.5 text-[10px] ${
                          incomplete ? 'font-semibold text-[#FF4D4D]' : 'text-slate-500'
                        }`}
                      >
                        {incomplete
                          ? 'Incomplete — no details entered yet. Click to open this section.'
                          : 'Documentation recorded. Click to review or edit.'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-amber-50 p-3 text-[10px] leading-5 text-amber-900">
              Confirm the record is accurate. Incomplete portions are highlighted in red and can
              still be saved as a Draft or completed later.
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="mt-6 space-y-4 rounded-2xl bg-apex-wash p-6">
            <h4 className="font-display text-xl font-semibold text-apex-navy">Ready to save?</h4>
            <p className="text-xs leading-6 text-slate-600">
              Save as a finalized Patient Chart to open the four SOAP records, or choose Save as
              Draft to store your work-in-progress under Patient Records as Draft.
            </p>
            <div className="grid gap-3 rounded-xl bg-white p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="text-[9px] font-bold uppercase text-slate-400">Patient</span>
                <div
                  className={`mt-0.5 font-semibold ${
                    !form.fullName?.trim() ? 'text-[#FF4D4D]' : 'text-apex-navy'
                  }`}
                >
                  {form.fullName?.trim() || 'Incomplete (Patient Name required to finalize)'}
                </div>
              </div>
              <div>
                <span className="text-[9px] font-bold uppercase text-slate-400">
                  Medical Diagnosis
                </span>
                <div className="mt-0.5 font-semibold text-apex-navy">
                  {form.medicalDiagnosis?.trim() || '—'}
                </div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-[#FF4D4D] bg-[#FF4D4D]/10 p-3 text-xs font-semibold text-[#FF4D4D]">
            {error}
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => step > 1 && setStep(step - 1)}
            disabled={step === 1}
            className="apex-btn-ghost px-5 py-2.5 text-xs disabled:opacity-40"
          >
            <Icon name="back" size={15} />
            Previous
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {step === 8 && (
              <button
                type="button"
                onClick={saveAsDraftAndExit}
                disabled={busy || draftLoading}
                className="apex-btn-ghost px-5 py-2.5 text-xs disabled:opacity-50"
              >
                Save as Draft
              </button>
            )}

            {step < 8 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                disabled={draftLoading}
                className="apex-btn-primary px-5 py-2.5 text-xs disabled:opacity-50"
              >
                {draftLoading ? 'Loading draft…' : 'Next step'}
                <Icon name="arrow" size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={save}
                disabled={busy}
                className="apex-btn-primary px-6 py-2.5 text-xs disabled:opacity-50"
              >
                {busy ? 'Saving…' : 'Save patient & open chart'}
                <Icon name="check" size={15} />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

type PatientDetail = Patient & {
  address: string | null;
  dateOfBirth: string | null;
  sex: string | null;
  nationality: string | null;
  language: string | null;
  civilStatus: string | null;
  contactNumber: string | null;
  occupation: string | null;
  handedness: string | null;
  religion: string | null;
  typeOfPatient: string | null;
  referringPhysician: string | null;
  referringDate: string | null;
  rehabilitationPhysician: string | null;
  informantName: string | null;
  informantRelationship: string | null;
  informantReliability: string | null;
  createdAt?: string;
  updatedAt?: string;
  soapNotes: {
    id: string;
    section: string;
    status: string;
    content: any;
    updatedAt: string;
    submittedAt?: string | null;
    reviewedAt?: string | null;
    reviewComment: string | null;
  }[];
  tasks: { id: string; title: string; status: string; dueDate: string | null }[];
};

const sections = [
  ['SUBJECTIVE', 'Subjective', 'S'],
  ['OBJECTIVE', 'Objective', 'O'],
  ['ASSESSMENT', 'Assessment', 'A'],
  ['PLAN', 'Plan', 'P'],
];

export function PatientDetailPage() {
  const { id = '' } = useParams();
  const q = useQuery({
    queryKey: ['patient', id],
    queryFn: () => api<PatientDetail>(`/patients/${id}`),
  });
  const { user } = useAuth();
  const ci = user?.role === 'CLINICAL_INSTRUCTOR';
  const nav = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();

  const [editing, setEditing] = useState<string | null>(null);
  const [content, setContent] = useState<Record<string, any>>({});
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<{
    id: string;
    decision: 'complete' | 'return';
  } | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [activeSection, setActiveSection] = useState('SUBJECTIVE');
  const [historyNote, setHistoryNote] = useState<string | null>(null);

  if (q.isLoading) return <Loading />;
  if (q.error || !q.data)
    return <Error text="Patient record could not be loaded or you do not have access." />;
  const p = q.data;

  function handleExportPdf() {
    setExporting(true);
    try {
      const mergedPatient: ExportablePatient = {
        ...p,
        soapNotes: p.soapNotes.map((n) => ({
          ...n,
          content: content[n.id] ?? n.content ?? {},
        })),
      };
      const filename = exportPatientRecordToPdf(mergedPatient, user ?? undefined);
      toast(`Clinical PDF exported: ${filename}`);
    } catch (e: any) {
      toast(e?.message || 'Could not generate PDF report.', 'error');
    } finally {
      setExporting(false);
    }
  }

  async function save(noteId: string, action: 'save' | 'submit') {
    setBusy(true);
    try {
      await api(`/notes/${noteId}`, {
        method: 'PUT',
        body: JSON.stringify({ content: content[noteId] ?? {}, action }),
      });
      await qc.invalidateQueries({ queryKey: ['patient', id] });
      await qc.invalidateQueries({ queryKey: ['patients'] });
      setEditing(null);
      toast(
        action === 'submit' ? 'Section submitted for instructor review.' : 'Draft saved.',
      );
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function review(noteId: string, decision: 'complete' | 'return', comment: string) {
    if (decision === 'return' && !comment.trim()) {
      toast('A reason is required when returning a section.', 'error');
      return;
    }
    try {
      await api(`/notes/${noteId}/review`, {
        method: 'POST',
        body: JSON.stringify({ decision, comment }),
      });
      await qc.invalidateQueries({ queryKey: ['patient', id] });
      await qc.invalidateQueries({ queryKey: ['reviews'] });
      toast(
        decision === 'complete' ? 'Marked as reviewed.' : 'Returned to student for revision.',
      );
      setReviewTarget(null);
      setReviewComment('');
    } catch (e: any) {
      toast(e.message, 'error');
    }
  }

  const detailNotesMap = Object.fromEntries(
    p.soapNotes.map((n) => [n.section, content[n.id] ?? n.content ?? {}]),
  );
  const detailProgress = computeAssessmentProgress(p, detailNotesMap);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => nav('/patients')}
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-apex-navy transition hover:bg-slate-100"
          >
            <Icon name="back" size={17} />
          </button>
          <div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-apex-teal">
              {p.patientCode} · Patient record
            </div>
            <h2 className="font-display text-2xl font-semibold text-white">{p.fullName}</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={handleExportPdf}
          disabled={exporting}
          className="apex-btn-primary px-5 py-2.5 text-xs disabled:opacity-60"
        >
          <Icon name="file" size={15} />
          {exporting ? 'Generating PDF…' : 'Export PDF Report'}
        </button>
      </div>

      <AssessmentProgressRing
        progress={detailProgress}
        theme="dark"
        onSelectSection={(sec) => {
          if (sec.id !== 'DEMOGRAPHICS') setActiveSection(sec.id);
        }}
      />

      <section className="apex-card space-y-4 p-5 text-apex-navy">
        <div className="grid gap-4 sm:grid-cols-4">
          <Info label="Medical diagnosis" value={p.medicalDiagnosis} />
          <Info
            label="Date of evaluation"
            value={
              p.dateOfEvaluation
                ? new Date(p.dateOfEvaluation).toLocaleDateString('en-PH', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : '—'
            }
          />
          <Info
            label="Date of birth / sex"
            value={`${p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString('en-PH') : '—'} · ${
              p.sex || '—'
            }`}
          />
          <Info label="Contact" value={p.contactNumber || '—'} />
        </div>
        <details className="rounded-xl bg-apex-wash/70 px-4 py-2.5">
          <summary className="cursor-pointer text-[10px] font-bold text-apex-blue">
            Full demographics &amp; referral details
          </summary>
          <div className="mt-3 grid gap-3 border-t border-slate-200/70 pt-3 sm:grid-cols-4">
            <Info label="Nationality" value={p.nationality} />
            <Info label="Civil status" value={p.civilStatus} />
            <Info label="Type of patient" value={p.typeOfPatient} />
            <Info label="Handedness" value={p.handedness} />
            <Info label="Language" value={p.language} />
            <Info label="Occupation" value={p.occupation} />
            <Info label="Religion" value={p.religion} />
            <Info label="Address" value={p.address} />
            <Info label="Referring physician" value={p.referringPhysician} />
            <Info
              label="Referring date"
              value={
                p.referringDate
                  ? new Date(p.referringDate).toLocaleDateString('en-PH', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : '—'
              }
            />
            <Info label="Rehab physician" value={p.rehabilitationPhysician} />
            <Info
              label="Informant"
              value={
                p.informantName
                  ? `${p.informantName}${p.informantRelationship ? ` (${p.informantRelationship})` : ''}`
                  : '—'
              }
            />
          </div>
        </details>
      </section>

      <div className="space-y-4">
        <div className="flex gap-2 overflow-x-auto rounded-2xl bg-white/10 p-2">
          {sections.map(([key, label, short]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveSection(key)}
              className={`min-w-[92px] flex-1 rounded-full px-4 py-2.5 text-[10px] font-bold transition ${
                activeSection === key
                  ? 'bg-white text-apex-navy'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <span className="mr-2 inline-grid h-5 w-5 place-items-center rounded-full bg-apex-teal text-[9px] text-white">
                {short}
              </span>
              {label}
            </button>
          ))}
        </div>

        {sections
          .filter(([key]) => key === activeSection)
          .map(([key, label, short]) => {
            const note = p.soapNotes.find((n) => n.section === key);
            if (!note) return null;
            const isEdit = editing === note.id;
            const vals = content[note.id] ?? note.content ?? {};
            return (
              <section key={key} className="apex-card overflow-hidden text-apex-navy">
                <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="section-number">{short}</span>
                    <div>
                      <h3 className="font-display text-lg font-semibold">{label}</h3>
                      <span className={`apex-chip ${colors[note.status] ?? colors.DRAFT}`}>
                        {labels[note.status] ?? note.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setHistoryNote(note.id)}
                      className="apex-btn-ghost px-2.5 py-2 text-[9px]"
                    >
                      <Icon name="clock" size={13} />
                      History
                    </button>
                    {!ci && note.status !== 'COMPLETED' && !isEdit && (
                      <button
                        type="button"
                        onClick={() => {
                          setContent((v) => ({ ...v, [note.id]: note.content ?? {} }));
                          setEditing(note.id);
                        }}
                        className="apex-btn-ghost px-3 py-2 text-[10px]"
                      >
                        <Icon name="edit" size={14} />
                        Edit
                      </button>
                    )}
                  </div>
                </header>

                <div className="space-y-3 p-5">
                  {isEdit ? (
                    <ClinicalSectionEditor
                      section={key}
                      value={vals}
                      onChange={(v) => setContent((x) => ({ ...x, [note.id]: v }))}
                    />
                  ) : (
                    <NoteSummary value={vals} />
                  )}

                  {note.reviewComment && (
                    <div className="rounded-xl bg-rose-50 p-3 text-[10px] text-rose-800">
                      <strong>Instructor feedback:</strong> {note.reviewComment}
                    </div>
                  )}

                  {isEdit && (
                    <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setContent((prev) => {
                            const next = { ...prev };
                            delete next[note.id];
                            return next;
                          });
                          setEditing(null);
                        }}
                        className="apex-btn-ghost px-4 py-2 text-[10px]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => save(note.id, 'save')}
                        className="apex-btn-ghost px-4 py-2 text-[10px]"
                      >
                        Save draft
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => save(note.id, 'submit')}
                        className="apex-btn-primary px-4 py-2 text-[10px]"
                      >
                        Submit for review
                        <Icon name="arrow" size={13} />
                      </button>
                    </div>
                  )}

                  {ci && note.status === 'SUBMITTED_FOR_REVIEW' && (
                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setReviewTarget({ id: note.id, decision: 'return' });
                          setReviewComment('');
                        }}
                        className="apex-btn-ghost border border-rose-200 px-4 py-2 text-[10px] text-rose-700"
                      >
                        Return for revision
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewTarget({ id: note.id, decision: 'complete' });
                          setReviewComment('');
                        }}
                        className="apex-btn-primary px-4 py-2 text-[10px]"
                      >
                        Mark as reviewed
                        <Icon name="check" size={13} />
                      </button>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
      </div>

      {historyNote && <RevisionHistory noteId={historyNote} onClose={() => setHistoryNote(null)} />}

      {reviewTarget && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-dialog-title"
            className="w-full max-w-lg rounded-[2rem] bg-white p-6 text-apex-navy shadow-2xl"
          >
            <h3 id="review-dialog-title" className="font-display text-xl font-semibold">
              {reviewTarget.decision === 'return' ? 'Return for revision' : 'Mark as reviewed'}
            </h3>
            <p className="mt-1 text-[10px] leading-5 text-slate-500">
              {reviewTarget.decision === 'return'
                ? 'Provide clear feedback for the student. A comment is required.'
                : 'Add an optional review comment for the student.'}
            </p>
            <label className="mt-4 block">
              <span className="apex-label">
                Instructor comment {reviewTarget.decision === 'return' ? '*' : '(optional)'}
              </span>
              <textarea
                autoFocus
                rows={5}
                maxLength={2000}
                className="apex-input resize-y"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Write actionable feedback…"
              />
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="apex-btn-ghost px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => review(reviewTarget.id, reviewTarget.decision, reviewComment)}
                disabled={reviewTarget.decision === 'return' && !reviewComment.trim()}
                className={`px-4 py-2 text-xs ${
                  reviewTarget.decision === 'return'
                    ? 'rounded-full bg-rose-600 font-bold text-white'
                    : 'apex-btn-primary'
                }`}
              >
                {reviewTarget.decision === 'return' ? 'Return to student' : 'Confirm review'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-apex-teal/40 bg-apex-teal/15 p-4 text-[10px] leading-5 text-slate-200">
        <strong>Clinical integrity notice:</strong> APEX does not generate clinical content. Enter
        findings and clinical reasoning yourself; use instructor review for feedback.
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: any }) {
  return (
    <div>
      <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">{label}</div>
      <div className="mt-1 text-xs font-semibold">{value || '—'}</div>
    </div>
  );
}

function NoteSummary({ value }: { value: any }) {
  const ignored = new Set(['id']);
  const label = (key: string) =>
    key.replace(/([A-Z])/g, ' $1').replace(/^./, (x) => x.toUpperCase());

  const render = (obj: any): any => {
    if (obj === null || obj === undefined || obj === '') return null;
    if (Array.isArray(obj)) {
      const rows = obj.filter((row: any) => {
        if (!row || typeof row !== 'object') return false;
        const entries = Object.entries(row).filter(([k]) => k !== 'id');
        if ('parameter' in row && entries.every(([k, x]) => k === 'parameter' || x === '' || x === null || x === undefined)) {
          return false;
        }
        return entries.some(([, x]) => x !== '' && x !== null && x !== undefined);
      });
      if (!rows.length) return null;
      const cols = [
        ...new Set(
          rows.flatMap((row: any) =>
            Object.keys(row ?? {}).filter((k: string) => !ignored.has(k)),
          ),
        ),
      ];
      return (
        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full min-w-[420px] border-collapse text-left">
            <thead>
              <tr>
                {cols.map((k) => (
                  <th
                    key={k}
                    className="bg-slate-50 px-3 py-2 text-[8px] font-bold uppercase tracking-wide text-slate-400"
                  >
                    {label(k)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row: any, i) => (
                <tr key={row?.id ?? i} className="border-t border-slate-100">
                  {cols.map((k) => (
                    <td key={k} className="px-3 py-2 text-[9px] leading-4">
                      {row?.[k] === true
                        ? '+'
                        : row?.[k] === false
                          ? '−'
                          : String(row?.[k] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (typeof obj === 'object') {
      const entries = Object.entries(obj).filter(
        ([k, v]) => !ignored.has(k) && v !== '' && v !== null && v !== undefined,
      );
      if (!entries.length) return null;
      return (
        <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
          {entries.map(([k, v]) => {
            const inner = render(v);
            if (!inner) return null;
            return (
              <div key={k}>
                <div className="text-[8px] font-bold uppercase text-slate-400">{label(k)}</div>
                <div className="mt-0.5 text-[10px] leading-4">{inner}</div>
              </div>
            );
          })}
        </div>
      );
    }
    return String(obj);
  };

  const shown = render(value);
  return shown ? (
    <div className="space-y-2">{shown}</div>
  ) : (
    <p className="text-[10px] italic text-slate-400">No documentation entered yet.</p>
  );
}
