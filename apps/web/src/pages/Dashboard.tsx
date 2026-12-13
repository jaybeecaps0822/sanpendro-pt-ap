import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowRight,
  Bell,
  Calendar as CalendarIcon,
  CheckCircle2,
  ClipboardList,
  Download,
  FileCheck2,
  FilePlus2,
  FileText,
  Search,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { DashboardWidgetId, usePreferences } from '../lib/preferences';
import { Avatar } from '../components/AppShell';
import { NewPatientIntroModal } from '../components/NewPatientIntroModal';
import { BentoCard } from '../components/ui/BentoCard';
import { ChartSkeleton, KpiSkeletonGrid, ListSkeleton } from '../components/ui/Skeleton';
import { useToast } from '../components/Toast';

type Patient = {
  id: string;
  patientCode: string;
  fullName: string;
  sex: string | null;
  dateOfEvaluation: string | null;
  updatedAt: string;
  medicalDiagnosis: string | null;
  soapNotes: { section: string; status: string }[];
};
type Task = {
  id: string;
  title: string;
  dueDate: string | null;
  status: string;
  type: string;
  patient?: { fullName: string; patientCode: string } | null;
};
type NotificationItem = {
  id: string;
  title: string;
  body: string | null;
  type: string;
  readAt: string | null;
  createdAt: string;
};

const statusStyle: Record<string, string> = {
  DRAFT: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  IN_PROGRESS: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
  SUBMITTED_FOR_REVIEW: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300',
  RETURNED_FOR_REVISION: 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300',
  COMPLETED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
};

const statusLabel: Record<string, string> = {
  DRAFT: 'Draft',
  IN_PROGRESS: 'In Progress',
  SUBMITTED_FOR_REVIEW: 'Submitted for Review',
  RETURNED_FOR_REVISION: 'Returned for Revision',
  COMPLETED: 'Completed',
};

const SOAP_CHART_COLORS: Record<string, string> = {
  DRAFT: '#94a3b8',
  IN_PROGRESS: '#f5b301',
  SUBMITTED_FOR_REVIEW: '#38bdf8',
  RETURNED_FOR_REVISION: '#fb7185',
  COMPLETED: '#10b981',
};

const WIDGET_LABELS: { id: DashboardWidgetId; label: string }[] = [
  { id: 'kpis', label: 'KPI Summary Cards' },
  { id: 'soapAnalytics', label: 'SOAP Status Analytics' },
  { id: 'activityChart', label: 'Section & Task Breakdown' },
  { id: 'recentPatients', label: 'Patient Records & Drafts' },
  { id: 'upcomingTasks', label: 'Upcoming Tasks' },
  { id: 'activityFeed', label: 'Recent Activity Feed' },
];

export function Dashboard() {
  const { user } = useAuth();
  const ci = user?.role === 'CLINICAL_INSTRUCTOR';
  const nav = useNavigate();
  const toast = useToast();
  const { widgets, toggleWidget, resetWidgets } = usePreferences();

  const [search, setSearch] = useState('');
  const [newRecordOpen, setNewRecordOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const patients = useQuery({
    queryKey: ['patients', search],
    queryFn: () => api<Patient[]>(`/patients${search ? `?q=${encodeURIComponent(search)}` : ''}`),
  });
  const drafts = useQuery({
    queryKey: ['patient-drafts'],
    queryFn: () => api<any[]>('/patient-drafts'),
    enabled: !ci,
  });
  const tasks = useQuery({
    queryKey: ['tasks'],
    queryFn: () => api<Task[]>('/tasks'),
  });
  const notifications = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api<NotificationItem[]>('/notifications'),
  });

  const allPatients = patients.data ?? [];
  const allDrafts = (drafts.data ?? []).filter((d) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      String(d.form?.fullName ?? 'Untitled Draft').toLowerCase().includes(term) ||
      String(d.form?.dateOfBirth ?? '').toLowerCase().includes(term) ||
      String(d.id ?? '').toLowerCase().includes(term)
    );
  });
  const allTasks = tasks.data ?? [];
  const pending = allTasks.filter((t) => t.status === 'PENDING');
  const completedTasks = allTasks.filter((t) => t.status === 'COMPLETED');
  const submitted = allPatients.filter((p) =>
    p.soapNotes?.some((n) => n.status === 'SUBMITTED_FOR_REVIEW'),
  ).length;
  const complete = allPatients.filter(
    (p) => p.soapNotes?.length && p.soapNotes.every((n) => n.status === 'COMPLETED'),
  ).length;

  const soapStatusData = useMemo(() => {
    const counts: Record<string, number> = {
      DRAFT: 0,
      IN_PROGRESS: 0,
      SUBMITTED_FOR_REVIEW: 0,
      RETURNED_FOR_REVISION: 0,
      COMPLETED: 0,
    };
    for (const p of allPatients) {
      for (const n of p.soapNotes ?? []) {
        if (counts[n.status] !== undefined) counts[n.status] += 1;
      }
    }
    return Object.entries(counts)
      .map(([key, value]) => ({
        key,
        name: statusLabel[key] ?? key,
        value,
        color: SOAP_CHART_COLORS[key] ?? '#4b95a9',
      }))
      .filter((d) => d.value > 0);
  }, [allPatients]);

  const sectionBreakdownData = useMemo(() => {
    const sections = ['SUBJECTIVE', 'OBJECTIVE', 'ASSESSMENT', 'PLAN'];
    return sections.map((sec) => {
      let completedCount = 0;
      let inReviewCount = 0;
      let activeCount = 0;
      for (const p of allPatients) {
        const note = p.soapNotes?.find((n) => n.section === sec);
        if (!note) continue;
        if (note.status === 'COMPLETED') completedCount += 1;
        else if (note.status === 'SUBMITTED_FOR_REVIEW') inReviewCount += 1;
        else activeCount += 1;
      }
      return {
        section: sec.slice(0, 1) + sec.slice(1, 4).toLowerCase(),
        Completed: completedCount,
        Review: inReviewCount,
        Drafting: activeCount,
      };
    });
  }, [allPatients]);

  function exportCaseloadCsv() {
    if (!allPatients.length) {
      toast('No patient records available to export.');
      return;
    }
    const headers = ['Patient Code', 'Full Name', 'Diagnosis', 'S Status', 'O Status', 'A Status', 'P Status', 'Last Updated'];
    const rows = allPatients.map((p) => {
      const getStatus = (sec: string) => p.soapNotes?.find((n) => n.section === sec)?.status ?? 'DRAFT';
      return [
        p.patientCode,
        `"${(p.fullName ?? '').replace(/"/g, '""')}"`,
        `"${(p.medicalDiagnosis ?? '').replace(/"/g, '""')}"`,
        getStatus('SUBJECTIVE'),
        getStatus('OBJECTIVE'),
        getStatus('ASSESSMENT'),
        getStatus('PLAN'),
        p.updatedAt ? new Date(p.updatedAt).toISOString().slice(0, 10) : '',
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apex-caseload-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Caseload summary exported to CSV.');
  }

  return (
    <div className="space-y-5">
      {/* Hero Bento Banner */}
      <BentoCard
        variant="clay"
        className="relative overflow-hidden bg-gradient-to-br from-apex-navy via-[#063659] to-apex-blue p-6 text-white dark:border-apex-teal/25 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-apex-teal/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-apex-gold/10 blur-3xl" />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-apex-teal">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} ·{' '}
              {ci ? 'Clinical Instructor' : 'Student'} Workspace
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">
              Welcome, {user?.firstName}!
            </h2>
            <p className="mt-1.5 max-w-xl text-xs text-white/75">
              {ci
                ? 'Review student SOAP submissions, track caseload progress, and manage clinical tasks.'
                : 'Your standardized physical therapy examination and SOAP documentation workspace.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportCaseloadCsv}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-bold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <Download size={14} />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => setCustomizeOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-bold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <SlidersHorizontal size={14} />
              Customize Bento
            </button>
          </div>
        </div>

        <div className="relative mt-5 grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="w-full rounded-full border border-white/15 bg-white/95 py-3 pl-11 pr-4 text-xs text-apex-navy outline-none ring-2 ring-transparent placeholder:text-slate-400 focus:ring-apex-teal dark:bg-slate-900/90 dark:text-white"
              placeholder="Search patient records by name, date of birth, or ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {ci ? (
            <Link
              to="/reviews"
              className="apex-btn-white px-5 py-3 text-xs shadow-lg"
            >
              <FileCheck2 size={15} />
              Review Submissions
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setNewRecordOpen(true)}
              className="apex-btn-white px-5 py-3 text-xs shadow-lg"
            >
              <FilePlus2 size={15} />
              New Patient Record
            </button>
          )}
          <Link
            to={ci ? '/students' : '/tasks'}
            className="apex-btn-outline-light px-5 py-3 text-xs backdrop-blur-sm"
          >
            {ci ? 'Student Management' : 'My Tasks'}
            <ArrowRight size={14} />
          </Link>
        </div>
      </BentoCard>

      {/* KPI Bento Row */}
      {widgets.kpis && (
        patients.isLoading || tasks.isLoading ? (
          <KpiSkeletonGrid />
        ) : (
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <KpiCard
              icon={<Users size={18} />}
              label={ci ? 'Assigned Caseload' : 'My Patients'}
              value={allPatients.length}
              accent="bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300"
              onClick={() => nav('/patients')}
            />
            <KpiCard
              icon={<ClipboardList size={18} />}
              label="Pending Tasks"
              value={pending.length}
              accent="bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
              onClick={() => nav('/tasks')}
            />
            <KpiCard
              icon={<FileText size={18} />}
              label={ci ? 'Awaiting Review' : 'Submitted for Review'}
              value={submitted}
              accent="bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300"
              onClick={() => nav(ci ? '/reviews' : '/patients')}
            />
            <KpiCard
              icon={<CheckCircle2 size={18} />}
              label="Completed Records"
              value={complete}
              accent="bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
              onClick={() => nav('/patients')}
            />
          </div>
        )
      )}

      {/* Analytics Bento Row (Recharts) */}
      {(widgets.soapAnalytics || widgets.activityChart) && (
        <div className="grid gap-4 lg:grid-cols-12">
          {widgets.soapAnalytics && (
            patients.isLoading ? (
              <div className="lg:col-span-5">
                <ChartSkeleton />
              </div>
            ) : (
              <BentoCard className="p-5 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg font-semibold">SOAP Status Breakdown</h3>
                    <p className="mt-0.5 text-[10px] text-[var(--text-secondary)]">
                      Distribution across all patient documentation sections
                    </p>
                  </div>
                  <span className="apex-chip bg-apex-wash text-apex-blue dark:bg-slate-800 dark:text-apex-teal">
                    {allPatients.length * 4} sections
                  </span>
                </div>

                {soapStatusData.length === 0 ? (
                  <div className="grid h-52 place-items-center text-xs text-slate-400">
                    No SOAP sections recorded yet.
                  </div>
                ) : (
                  <div className="mt-3 grid items-center gap-3 sm:grid-cols-[1fr_auto]">
                    <div className="h-52 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={soapStatusData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={52}
                            outerRadius={78}
                            paddingAngle={3}
                          >
                            {soapStatusData.map((entry) => (
                              <Cell key={entry.key} fill={entry.color} stroke="none" />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              borderRadius: '12px',
                              border: 'none',
                              boxShadow: '0 10px 25px rgba(2,42,75,0.18)',
                              fontSize: '12px',
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-2 pr-2">
                      {soapStatusData.map((item) => (
                        <div key={item.key} className="flex items-center gap-2 text-[11px]">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="font-semibold text-[var(--text-secondary)]">{item.name}</span>
                          <span className="ml-auto font-bold">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </BentoCard>
            )
          )}

          {widgets.activityChart && (
            patients.isLoading ? (
              <div className={widgets.soapAnalytics ? 'lg:col-span-7' : 'lg:col-span-12'}>
                <ChartSkeleton />
              </div>
            ) : (
              <BentoCard className={`p-5 ${widgets.soapAnalytics ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg font-semibold">SOAP Section Progress</h3>
                    <p className="mt-0.5 text-[10px] text-[var(--text-secondary)]">
                      Completed vs. under review vs. drafting across S · O · A · P
                    </p>
                  </div>
                  <span className="apex-chip bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                    {completedTasks.length}/{allTasks.length} tasks done
                  </span>
                </div>

                <div className="mt-3 h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={sectionBreakdownData} barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                      <XAxis dataKey="section" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: 'none',
                          boxShadow: '0 10px 25px rgba(2,42,75,0.18)',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="Completed" fill="#10b981" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Review" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Drafting" fill="#f5b301" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </BentoCard>
            )
          )}
        </div>
      )}

      {/* Main Content Bento Grid */}
      <div className="grid gap-4 lg:grid-cols-12">
        {widgets.recentPatients && (
          <BentoCard className="overflow-hidden lg:col-span-7">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div>
                <h3 className="font-display text-lg font-semibold">Patient Records</h3>
                <p className="mt-0.5 text-[10px] text-[var(--text-secondary)]">
                  {ci ? 'Assigned clinical caseload' : 'Your recent patient records and drafts'}
                </p>
              </div>
              <Link
                to="/patients"
                className="rounded-full border border-slate-200 px-3.5 py-1.5 text-[10px] font-bold transition hover:border-apex-teal hover:text-apex-teal dark:border-slate-700"
              >
                View All →
              </Link>
            </div>

            {patients.isLoading ? (
              <ListSkeleton rows={4} />
            ) : patients.error ? (
              <Error text="Could not load patient records." />
            ) : allPatients.length === 0 && allDrafts.length === 0 ? (
              <Empty
                title="No patient records yet"
                text="Create your first patient record to begin documentation."
                action={
                  !ci ? (
                    <button
                      type="button"
                      className="apex-btn-primary px-4 py-2 text-[10px]"
                      onClick={() => setNewRecordOpen(true)}
                    >
                      New patient
                    </button>
                  ) : undefined
                }
              />
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {allDrafts.slice(0, 2).map((d) => {
                  const name = d.form?.fullName?.trim() || 'Untitled Draft';
                  return (
                    <button
                      key={`draft-${d.id}`}
                      onClick={() => nav(`/patients/new?draft=${d.id}`)}
                      className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50/80 dark:hover:bg-white/5"
                    >
                      <Avatar
                        user={{ firstName: name[0], lastName: name.split(' ').at(-1)?.[0] ?? 'D' }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-bold">{name}</span>
                          <span className="text-[9px] text-slate-400">Saved Draft</span>
                        </div>
                        <p className="mt-0.5 truncate text-[10px] text-[var(--text-secondary)]">
                          Updated {new Date(d.updatedAt ?? Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      <span className={`apex-chip ${statusStyle.DRAFT}`}>Draft</span>
                      <ArrowRight size={14} className="shrink-0 text-slate-300" />
                    </button>
                  );
                })}

                {allPatients.slice(0, 5).map((p) => {
                  const note = p.soapNotes?.find((n) => n.section === 'SUBJECTIVE');
                  const status = note?.status ?? 'DRAFT';
                  return (
                    <button
                      key={p.id}
                      onClick={() => nav(`/patients/${p.id}`)}
                      className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-slate-50/80 dark:hover:bg-white/5"
                    >
                      <Avatar
                        user={{
                          firstName: p.fullName.split(' ')[0],
                          lastName: p.fullName.split(' ').at(-1),
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-bold">{p.fullName}</span>
                          <span className="text-[10px] text-slate-400">{p.patientCode}</span>
                        </div>
                        <p className="mt-0.5 truncate text-[10px] text-[var(--text-secondary)]">
                          {p.medicalDiagnosis || 'No diagnosis entered'} · Updated{' '}
                          {new Date(p.updatedAt ?? p.dateOfEvaluation ?? Date.now()).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <span className={`apex-chip ${statusStyle[status]}`}>{statusLabel[status]}</span>
                      <ArrowRight size={14} className="shrink-0 text-slate-300" />
                    </button>
                  );
                })}
              </div>
            )}
          </BentoCard>
        )}

        {/* Right Bento Column: Tasks + Activity + Calendar Quick Card */}
        <div className={`space-y-4 ${widgets.recentPatients ? 'lg:col-span-5' : 'lg:col-span-12'}`}>
          {widgets.upcomingTasks && (
            <BentoCard className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                <div>
                  <h3 className="font-display text-lg font-semibold">Upcoming Tasks</h3>
                  <p className="mt-0.5 text-[10px] text-[var(--text-secondary)]">
                    Pending clinical documentation &amp; reviews
                  </p>
                </div>
                <Link to="/tasks" className="text-[10px] font-bold text-apex-teal hover:underline">
                  All tasks →
                </Link>
              </div>
              {tasks.isLoading ? (
                <ListSkeleton rows={3} />
              ) : pending.length === 0 ? (
                <Empty title="All clear!" text="No pending tasks right now." />
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {pending.slice(0, 3).map((t) => (
                    <div key={t.id} className="flex items-start gap-3 px-5 py-3.5">
                      <div className="apex-clay-icon mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-apex-wash text-apex-blue dark:bg-slate-800 dark:text-apex-teal">
                        <ClipboardList size={15} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold leading-4">{t.title}</div>
                        <div className="mt-1 text-[10px] text-[var(--text-secondary)]">
                          {t.patient?.fullName ?? 'General'} ·{' '}
                          {t.dueDate
                            ? `Due ${new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                            : 'No due date'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </BentoCard>
          )}

          {widgets.activityFeed && (
            <BentoCard className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Activity size={15} className="text-apex-teal" />
                  <h3 className="font-display text-base font-semibold">Activity Feed</h3>
                </div>
                <Link to="/notifications" className="text-[10px] font-bold text-apex-teal hover:underline">
                  View all →
                </Link>
              </div>
              {notifications.isLoading ? (
                <ListSkeleton rows={2} />
              ) : !(notifications.data ?? []).length ? (
                <div className="p-5 text-center text-xs text-slate-400">No recent notifications yet.</div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(notifications.data ?? []).slice(0, 3).map((n) => (
                    <div key={n.id} className="flex items-start gap-3 px-5 py-3">
                      <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-apex-teal/15 text-apex-teal">
                        <Bell size={13} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11px] font-bold">{n.title}</div>
                        {n.body && (
                          <p className="mt-0.5 truncate text-[10px] text-[var(--text-secondary)]">{n.body}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </BentoCard>
          )}

          <Link
            to="/calendar"
            className="apex-card group flex items-center gap-4 p-5 transition hover:-translate-y-0.5"
          >
            <div className="apex-clay-icon grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-apex-navy text-white dark:bg-apex-teal dark:text-apex-navy">
              <CalendarIcon size={18} />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold">Plan your day</h4>
              <p className="mt-0.5 text-[10px] text-[var(--text-secondary)]">
                View scheduled patient appointments and task deadlines.
              </p>
            </div>
            <ArrowRight size={16} className="text-apex-teal transition group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* Customize Bento Widgets Dialog */}
      <Dialog.Root open={customizeOpen} onOpenChange={setCustomizeOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[70] bg-apex-navy/55 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-[75] w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-[1.75rem] border border-slate-200 bg-white p-6 text-apex-navy shadow-2xl dark:border-slate-700 dark:bg-[#081e34] dark:text-slate-100">
            <Dialog.Title className="font-display text-xl font-semibold">Customize Bento Grid</Dialog.Title>
            <Dialog.Description className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Show or hide dashboard widgets to fit your workflow.
            </Dialog.Description>

            <div className="mt-4 space-y-2">
              {WIDGET_LABELS.map((w) => (
                <label
                  key={w.id}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5 text-xs font-semibold transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-white/5"
                >
                  <span>{w.label}</span>
                  <input
                    type="checkbox"
                    checked={widgets[w.id]}
                    onChange={() => toggleWidget(w.id)}
                    className="h-4 w-4 accent-apex-teal"
                  />
                </label>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={resetWidgets}
                className="text-xs font-bold text-apex-teal hover:underline"
              >
                Reset defaults
              </button>
              <Dialog.Close asChild>
                <button type="button" className="apex-btn-primary px-5 py-2 text-xs">
                  Done
                </button>
              </Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <NewPatientIntroModal
        open={newRecordOpen}
        onClose={() => setNewRecordOpen(false)}
        onStart={() => {
          setNewRecordOpen(false);
          nav('/patients/new');
        }}
      />
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  accent,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent: string;
  onClick: () => void;
}) {
  return (
    <BentoCard interactive variant="clay" className="cursor-pointer p-4 sm:p-5" onClick={onClick}>
      <div className={`apex-clay-icon grid h-10 w-10 place-items-center rounded-2xl ${accent}`}>{icon}</div>
      <div className="mt-3 font-display text-3xl font-semibold">{value}</div>
      <div className="mt-1 text-[11px] font-bold text-[var(--text-secondary)]">{label}</div>
    </BentoCard>
  );
}

export function Loading() {
  return (
    <div className="grid min-h-32 place-items-center">
      <div className="h-7 w-7 animate-spin rounded-full border-3 border-apex-teal border-t-transparent" />
    </div>
  );
}

export function Error({ text }: { text: string }) {
  return (
    <div
      role="alert"
      className="m-4 rounded-xl bg-rose-50 p-4 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-200"
    >
      {text}
    </div>
  );
}

export function Empty({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-44 place-items-center p-6 text-center">
      <div>
        <div className="apex-clay-icon mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-apex-wash text-apex-teal dark:bg-slate-800">
          <FileText size={18} />
        </div>
        <h4 className="mt-3 text-sm font-bold">{title}</h4>
        <p className="mx-auto mt-1 max-w-xs text-[11px] leading-5 text-[var(--text-secondary)]">{text}</p>
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
