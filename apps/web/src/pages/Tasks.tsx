import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Check, CheckCircle2, ClipboardList, Plus, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Empty, Error } from './Dashboard';
import { useToast } from '../components/Toast';
import { BentoCard } from '../components/ui/BentoCard';
import { ListSkeleton } from '../components/ui/Skeleton';

type Task = {
  id: string;
  assigneeId?: string;
  title: string;
  dueDate: string | null;
  status: 'PENDING' | 'COMPLETED';
  type: string;
  patient?: { fullName: string; patientCode: string } | null;
  assignee?: { id: string; firstName: string; lastName: string; cohort?: string | null };
  assignedBy?: { firstName: string; lastName: string } | null;
};

export function Tasks() {
  const { user } = useAuth();
  const ci = user?.role === 'CLINICAL_INSTRUCTOR';
  const [createOpen, setCreateOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const qc = useQueryClient();
  const toast = useToast();

  const q = useQuery({ queryKey: ['tasks'], queryFn: () => api<Task[]>('/tasks') });
  const managed = useQuery({
    queryKey: ['managedTasks'],
    queryFn: () => api<Task[]>('/tasks/managed'),
    enabled: !!ci,
  });

  const mutation = useMutation({
    mutationFn: (id: string) => api(`/tasks/${id}/complete`, { method: 'PATCH' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: ['managedTasks'] });
      toast('Task marked complete.');
    },
  });

  const tasks = ci
    ? Array.from(new Map([...(q.data ?? []), ...(managed.data ?? [])].map((t) => [t.id, t])).values())
    : (q.data ?? []);
  const shown = tasks.filter(
    (t) => filter === 'all' || (filter === 'pending' ? t.status === 'PENDING' : t.status === 'COMPLETED'),
  );
  const isLoading = ci ? q.isLoading && managed.isLoading : q.isLoading;
  const isError = ci ? q.error && managed.error : q.error;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            {ci ? 'Task management' : 'My tasks'}
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {ci
              ? 'Review your own tasks and monitor work assigned to your students.'
              : 'Pending, upcoming, completed, and overdue work.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ci && (
            <button onClick={() => setCreateOpen(true)} className="apex-btn-primary px-4 py-2 text-xs">
              <Plus size={14} />
              Assign task
            </button>
          )}
          <div className="apex-glass flex rounded-full p-1 shadow-sm">
            {[
              ['all', 'All'],
              ['pending', 'Pending'],
              ['completed', 'Completed'],
            ].map(([k, v]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`rounded-full px-4 py-1.5 text-[11px] font-bold transition ${
                  filter === k
                    ? 'bg-apex-navy text-white dark:bg-apex-teal dark:text-apex-navy'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Mini
          label="Pending"
          value={tasks.filter((t) => t.status === 'PENDING').length}
          color="text-amber-700 bg-amber-50 dark:bg-amber-900/40 dark:text-amber-300"
        />
        <Mini
          label="Completed"
          value={tasks.filter((t) => t.status === 'COMPLETED').length}
          color="text-emerald-700 bg-emerald-50 dark:bg-emerald-900/40 dark:text-emerald-300"
        />
        <Mini
          label="Overdue"
          value={tasks.filter((t) => t.status === 'PENDING' && t.dueDate && new Date(t.dueDate) < new Date()).length}
          color="text-rose-700 bg-rose-50 dark:bg-rose-900/40 dark:text-rose-300"
        />
      </div>

      <BentoCard className="overflow-hidden">
        {isLoading ? (
          <ListSkeleton rows={4} />
        ) : isError ? (
          <Error text="Tasks could not be loaded." />
        ) : !shown.length ? (
          <Empty title="No tasks in this view" text="You’re all caught up. Assigned tasks will appear here." />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {shown.map((t) => {
              const overdue = t.status === 'PENDING' && t.dueDate && new Date(t.dueDate) < new Date();
              const canComplete =
                t.status === 'PENDING' &&
                (!t.assignee || t.assignee.id === user?.id || t.assigneeId === user?.id);
              return (
                <div key={t.id} className="flex items-start gap-4 p-5 transition hover:bg-slate-50/60 dark:hover:bg-white/5">
                  <div
                    className={`apex-clay-icon mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${
                      t.status === 'COMPLETED'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : 'bg-apex-wash text-apex-blue dark:bg-slate-800 dark:text-apex-teal'
                    }`}
                  >
                    {t.status === 'COMPLETED' ? <CheckCircle2 size={18} /> : <ClipboardList size={18} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3
                      className={`text-xs font-bold ${
                        t.status === 'COMPLETED' ? 'text-slate-400 line-through' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {t.title}
                    </h3>
                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                      {t.patient?.fullName ?? 'General task'}
                      {t.patient ? ` · ${t.patient.patientCode}` : ''}
                    </p>
                    <div
                      className={`mt-2 flex flex-wrap items-center gap-3 text-[10px] ${
                        overdue ? 'font-bold text-rose-500' : 'text-slate-400'
                      }`}
                    >
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {t.dueDate
                          ? new Date(t.dueDate).toLocaleDateString('en-PH', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : 'No deadline'}
                      </span>
                      <span>
                        {ci && t.assignee
                          ? `Assigned to ${t.assignee.firstName} ${t.assignee.lastName}`
                          : t.assignedBy
                            ? `Assigned by ${t.assignedBy.firstName} ${t.assignedBy.lastName}`
                            : t.type.replaceAll('_', ' ')}
                      </span>
                      {overdue && (
                        <span className="apex-chip bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
                          Overdue
                        </span>
                      )}
                    </div>
                  </div>
                  {canComplete && (
                    <button
                      disabled={mutation.isPending}
                      onClick={() => mutation.mutate(t.id)}
                      className="apex-btn-primary px-3.5 py-2 text-[11px] disabled:opacity-50"
                    >
                      <Check size={14} />
                      <span className="hidden sm:block">Complete</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </BentoCard>
      {createOpen && <AssignTaskModal onClose={() => setCreateOpen(false)} />}
    </div>
  );
}

function Mini({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <BentoCard variant="clay" className="p-4">
      <span className={`apex-chip ${color}`}>{label}</span>
      <div className="mt-2 font-display text-3xl font-semibold">{value}</div>
    </BentoCard>
  );
}

function AssignTaskModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const students = useQuery({ queryKey: ['students'], queryFn: () => api<any[]>('/students') });
  const patients = useQuery({ queryKey: ['patients'], queryFn: () => api<any[]>('/patients') });
  const [studentId, setStudentId] = useState('');
  const [patientId, setPatientId] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('CUSTOM');
  const [dueDate, setDueDate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          assigneeId: studentId,
          patientId: patientId || undefined,
          title,
          type,
          dueDate: dueDate ? new Date(`${dueDate}T12:00:00`).toISOString() : undefined,
        }),
      });
      await qc.invalidateQueries({ queryKey: ['managedTasks'] });
      toast('Task assigned and student notified.');
      onClose();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-apex-navy/55 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={submit}
        className="w-full max-w-lg rounded-[2rem] border border-slate-200 bg-white p-6 text-apex-navy shadow-2xl dark:border-slate-700 dark:bg-[#081e34] dark:text-slate-100"
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-xl font-semibold">Assign a task</h3>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              A notification will be sent to the selected student.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10">
            <X size={18} />
          </button>
        </div>
        <div className="mt-5 space-y-3">
          <label className="block">
            <span className="apex-label">Student *</span>
            <select required className="apex-input" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              <option value="">Select assigned student…</option>
              {(students.data ?? []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName} · {s.cohort || s.studentFacultyId}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="apex-label">Patient (optional)</span>
            <select className="apex-input" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              <option value="">No patient linked</option>
              {(patients.data ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} · {p.patientCode}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="apex-label">Task type</span>
            <select className="apex-input" value={type} onChange={(e) => setType(e.target.value)}>
              {[
                ['CUSTOM', 'Custom task'],
                ['CREATE_PLAN_OF_CARE', 'Create Plan of Care'],
                ['SUBMIT_SUBJECTIVE', 'Submit Subjective'],
                ['SUBMIT_OBJECTIVE', 'Submit Objective'],
                ['SUBMIT_ASSESSMENT', 'Submit Assessment'],
                ['SUBMIT_PLAN', 'Submit Plan'],
                ['ISSUE_OUTCOME_MEASURE', 'Issue Outcome Measure'],
                ['SCHEDULE_REEVALUATION', 'Schedule Re-evaluation'],
                ['UPDATE_CONSENT_FORM', 'Update Consent Form'],
              ].map(([v, l]) => (
                <option value={v} key={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="apex-label">Task title *</span>
            <input
              required
              minLength={3}
              maxLength={180}
              className="apex-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Write a clear action for the student"
            />
          </label>
          <label className="block">
            <span className="apex-label">Due date</span>
            <input type="date" className="apex-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </label>
        </div>
        {error && (
          <div role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/60 dark:text-rose-200">
            {error}
          </div>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="apex-btn-ghost px-4 py-2 text-xs">
            Cancel
          </button>
          <button disabled={busy || students.isLoading} className="apex-btn-primary px-5 py-2 text-xs">
            {busy ? 'Assigning…' : 'Assign task'}
          </button>
        </div>
      </form>
    </div>
  );
}
