import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar as CalendarIcon, CheckSquare, Plus, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Empty, Error, Loading } from './Dashboard';
import { useToast } from '../components/Toast';
import { BentoCard } from '../components/ui/BentoCard';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

type Task = {
  id: string;
  title: string;
  dueDate: string | null;
  status: string;
  assignee?: { id: string; firstName: string; lastName: string };
  patient?: { id: string; fullName: string; patientCode: string } | null;
};

type Appointment = {
  id: string;
  title: string;
  type: string;
  status: string;
  startsAt: string;
  endsAt: string;
  location: string | null;
  notes: string | null;
  patient: { id: string; fullName: string; patientCode: string };
  assignee: { id: string; firstName: string; lastName: string; cohort?: string | null };
};

const typeLabel: Record<string, string> = {
  PT_SESSION: 'PT session',
  REEVALUATION: 'Re-evaluation',
  CONSULTATION: 'Consultation',
  OTHER: 'Other',
};

export function Calendar() {
  const { user } = useAuth();
  const ci = user?.role === 'CLINICAL_INSTRUCTOR';
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const qc = useQueryClient();
  const toast = useToast();

  const own = useQuery({ queryKey: ['tasks'], queryFn: () => api<Task[]>('/tasks') });
  const managed = useQuery({
    queryKey: ['managedTasks'],
    queryFn: () => api<Task[]>('/tasks/managed'),
    enabled: !!ci,
  });
  const tasks = ci
    ? Array.from(new Map([...(own.data ?? []), ...(managed.data ?? [])].map((t) => [t.id, t])).values())
    : (own.data ?? []);

  const from = new Date(month.getFullYear(), month.getMonth(), 1).toISOString();
  const to = new Date(month.getFullYear(), month.getMonth() + 1, 1).toISOString();
  const appt = useQuery({
    queryKey: ['appointments', from],
    queryFn: () => api<Appointment[]>(`/appointments?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
  });
  const appointments = appt.data ?? [];

  const start = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (start.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, i) => {
    const day = i - offset + 1;
    return day > 0 && day <= days ? day : null;
  });

  const taskDates = useMemo(() => {
    const out: Record<string, Task[]> = {};
    tasks.forEach((t) => {
      if (!t.dueDate) return;
      const d = new Date(t.dueDate);
      if (d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth()) {
        const k = d.getDate().toString();
        out[k] = [...(out[k] ?? []), t];
      }
    });
    return out;
  }, [tasks, month]);

  const appointmentDates = useMemo(() => {
    const out: Record<string, Appointment[]> = {};
    appointments.forEach((a) => {
      const d = new Date(a.startsAt);
      if (d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth()) {
        const k = d.getDate().toString();
        out[k] = [...(out[k] ?? []), a];
      }
    });
    return out;
  }, [appointments, month]);

  const selectedTasks = selected ? taskDates[selected] ?? [] : [];
  const selectedAppointments = selected ? appointmentDates[selected] ?? [] : [];
  const today = new Date();

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api(`/appointments/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['appointments'] });
      toast('Appointment updated.');
    },
  });

  const setMonthBy = (n: number) => {
    setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
    setSelected(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">Task calendar</h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {ci
              ? 'Deadlines and appointments across your assigned students.'
              : 'Your deadlines and scheduled patient appointments.'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/tasks" className="apex-btn-ghost border border-slate-200 px-4 py-2 text-xs dark:border-slate-700">
            <CheckSquare size={14} />
            List view
          </Link>
          <button onClick={() => setModal(true)} className="apex-btn-primary px-4 py-2 text-xs">
            <Plus size={14} />
            Schedule appointment
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <BentoCard className="p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <button
              aria-label="Previous month"
              onClick={() => setMonthBy(-1)}
              className="grid h-9 w-9 place-items-center rounded-full bg-apex-wash text-apex-navy transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            >
              <ArrowLeft size={16} />
            </button>
            <h3 className="font-display text-xl font-semibold">
              {month.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })}
            </h3>
            <button
              aria-label="Next month"
              onClick={() => setMonthBy(1)}
              className="grid h-9 w-9 place-items-center rounded-full bg-apex-wash text-apex-navy transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            >
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="py-2 text-center text-[10px] font-bold uppercase text-slate-400">
                {d}
              </div>
            ))}
            {cells.map((d, i) => {
              const dayTasks = d ? taskDates[String(d)] ?? [] : [];
              const dayAppts = d ? appointmentDates[String(d)] ?? [] : [];
              const hasEvents = dayTasks.length + dayAppts.length > 0;
              const isToday =
                d &&
                today.getDate() === d &&
                today.getMonth() === month.getMonth() &&
                today.getFullYear() === month.getFullYear();
              return (
                <button
                  key={i}
                  disabled={!d}
                  onClick={() => setSelected(String(d))}
                  className={`relative min-h-[58px] rounded-xl p-1 text-xs transition sm:min-h-[76px] ${
                    d ? 'hover:bg-apex-wash dark:hover:bg-white/5' : ''
                  } ${selected === String(d) ? 'ring-2 ring-apex-teal' : ''}`}
                >
                  <span
                    className={`mx-auto grid h-7 w-7 place-items-center rounded-full text-[11px] ${
                      isToday ? 'bg-apex-navy font-bold text-white dark:bg-apex-teal dark:text-apex-navy' : ''
                    }`}
                  >
                    {d ?? ''}
                  </span>
                  {hasEvents && (
                    <span className="mt-1 flex justify-center gap-1">
                      {dayTasks.slice(0, 2).map((e, j) => (
                        <i
                          key={`t${j}`}
                          className={`h-1.5 w-1.5 rounded-full ${
                            e.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-apex-teal'
                          }`}
                        />
                      ))}
                      {dayAppts.slice(0, 2).map((a, j) => (
                        <i
                          key={`a${j}`}
                          className={`h-1.5 w-1.5 rounded-full ${
                            a.status === 'CANCELLED' ? 'bg-slate-300' : 'bg-violet-500'
                          }`}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-4 text-[10px] text-[var(--text-secondary)]">
            <span className="flex items-center gap-1.5">
              <i className="h-2 w-2 rounded-full bg-apex-teal" />
              Pending task
            </span>
            <span className="flex items-center gap-1.5">
              <i className="h-2 w-2 rounded-full bg-emerald-500" />
              Completed task
            </span>
            <span className="flex items-center gap-1.5">
              <i className="h-2 w-2 rounded-full bg-violet-500" />
              Appointment
            </span>
          </div>
        </BentoCard>

        <BentoCard className="min-h-72 p-5">
          <h3 className="font-display text-lg font-semibold">
            {selected
              ? new Date(month.getFullYear(), month.getMonth(), Number(selected)).toLocaleDateString('en-PH', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })
              : 'Select a date'}
          </h3>
          {own.isLoading || managed.isLoading || appt.isLoading ? (
            <Loading />
          ) : own.error || managed.error || appt.error ? (
            <Error text="Calendar events could not be loaded." />
          ) : !selected ? (
            <p className="mt-3 text-xs leading-5 text-[var(--text-secondary)]">
              Choose a date to see tasks and scheduled patient appointments.
            </p>
          ) : !selectedTasks.length && !selectedAppointments.length ? (
            <div className="mt-3">
              <Empty title="No events scheduled" text="There are no tasks or appointments for this date." />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {selectedTasks.map((t) => (
                <article key={t.id} className="rounded-2xl bg-apex-wash p-4 dark:bg-slate-800/70">
                  <div className="flex items-start gap-2">
                    <span
                      className={`mt-1 h-2 w-2 rounded-full ${
                        t.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-apex-teal'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold">{t.title}</div>
                      {t.patient && (
                        <div className="mt-1 text-[10px] text-[var(--text-secondary)]">
                          {t.patient.fullName} · {t.patient.patientCode}
                        </div>
                      )}
                      {t.assignee && (
                        <div className="mt-1 text-[10px] text-[var(--text-secondary)]">
                          Assigned: {t.assignee.firstName} {t.assignee.lastName}
                        </div>
                      )}
                      {t.patient && (
                        <Link
                          to={`/patients/${t.patient.id}`}
                          className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-apex-teal hover:underline"
                        >
                          Open patient
                          <ArrowRight size={12} />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              ))}

              {selectedAppointments.map((a) => (
                <article
                  key={a.id}
                  className="rounded-2xl border border-violet-200/70 bg-violet-50/70 p-4 dark:border-violet-800/40 dark:bg-violet-950/30"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold">{a.title}</div>
                      <div className="mt-1 text-[10px] text-violet-700 dark:text-violet-300">
                        {typeLabel[a.type] ?? a.type} ·{' '}
                        {new Date(a.startsAt).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })}–
                        {new Date(a.endsAt).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })}
                      </div>
                      <div className="mt-1 text-[10px] text-[var(--text-secondary)]">
                        {a.patient.fullName} · {a.patient.patientCode} · {a.assignee.firstName} {a.assignee.lastName}
                      </div>
                      {a.location && <div className="mt-1 text-[10px] text-[var(--text-secondary)]">{a.location}</div>}
                      {a.notes && <p className="mt-2 text-[10px] leading-4 text-[var(--text-secondary)]">{a.notes}</p>}
                    </div>
                    <span className="apex-chip bg-white text-violet-700 dark:bg-slate-800 dark:text-violet-300">
                      {a.status}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link to={`/patients/${a.patient.id}`} className="apex-btn-ghost px-3 py-1.5 text-[10px]">
                      Patient chart
                    </Link>
                    {a.status === 'SCHEDULED' && (
                      <>
                        <button
                          onClick={() => statusMutation.mutate({ id: a.id, status: 'COMPLETED' })}
                          className="apex-btn-ghost px-3 py-1.5 text-[10px] text-emerald-700 dark:text-emerald-400"
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => setCancelTarget(a)}
                          className="apex-btn-ghost px-3 py-1.5 text-[10px] text-rose-700 dark:text-rose-400"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </BentoCard>
      </div>

      {modal && (
        <AppointmentModal
          onClose={() => setModal(false)}
          onSaved={() => {
            qc.invalidateQueries({ queryKey: ['appointments'] });
            setModal(false);
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title="Cancel appointment?"
        description={`Are you sure you want to cancel "${cancelTarget?.title ?? 'this appointment'}"?`}
        confirmLabel="Cancel appointment"
        destructive
        onConfirm={() => {
          if (cancelTarget) statusMutation.mutate({ id: cancelTarget.id, status: 'CANCELLED' });
        }}
      />
    </div>
  );
}

function AppointmentModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const { user } = useAuth();
  const ci = user?.role === 'CLINICAL_INSTRUCTOR';
  const patients = useQuery({ queryKey: ['patients'], queryFn: () => api<any[]>('/patients') });
  const students = useQuery({
    queryKey: ['students'],
    queryFn: () => api<any[]>('/students'),
    enabled: !!ci,
  });
  const [patientId, setPatientId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('PT_SESSION');
  const [date, setDate] = useState('');
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('10:00');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patientId,
          ...(assigneeId ? { assigneeId } : {}),
          title,
          type,
          startsAt: new Date(`${date}T${start}:00`).toISOString(),
          endsAt: new Date(`${date}T${end}:00`).toISOString(),
          location,
          notes,
        }),
      });
      onSaved();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-apex-navy/55 p-4 backdrop-blur-sm">
      <form
        onSubmit={submit}
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[2rem] border border-slate-200 bg-white p-6 text-apex-navy shadow-2xl dark:border-slate-700 dark:bg-[#081e34] dark:text-slate-100"
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-xl font-semibold">Schedule patient appointment</h3>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              Appointments appear alongside task deadlines on your calendar.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="apex-label">Patient *</span>
            <select required className="apex-input" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              <option value="">Select patient…</option>
              {(patients.data ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} · {p.patientCode}
                </option>
              ))}
            </select>
          </label>
          {ci && (
            <label className="block sm:col-span-2">
              <span className="apex-label">Assigned student</span>
              <select className="apex-input" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
                <option value="">Assign to me</option>
                {(students.data ?? []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.firstName} {s.lastName} · {s.cohort ?? s.studentFacultyId}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="block">
            <span className="apex-label">Appointment type</span>
            <select className="apex-input" value={type} onChange={(e) => setType(e.target.value)}>
              {[
                ['PT_SESSION', 'PT session'],
                ['REEVALUATION', 'Re-evaluation'],
                ['CONSULTATION', 'Consultation'],
                ['OTHER', 'Other'],
              ].map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="apex-label">Title *</span>
            <input
              required
              minLength={3}
              maxLength={180}
              className="apex-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Re-evaluation"
            />
          </label>
          <label className="block">
            <span className="apex-label">Date *</span>
            <input type="date" required className="apex-input" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label>
              <span className="apex-label">Start *</span>
              <input type="time" required className="apex-input" value={start} onChange={(e) => setStart(e.target.value)} />
            </label>
            <label>
              <span className="apex-label">End *</span>
              <input type="time" required className="apex-input" value={end} onChange={(e) => setEnd(e.target.value)} />
            </label>
          </div>
          <label className="block">
            <span className="apex-label">Location</span>
            <input maxLength={160} className="apex-input" value={location} onChange={(e) => setLocation(e.target.value)} />
          </label>
          <label className="block">
            <span className="apex-label">Notes</span>
            <textarea rows={2} maxLength={2000} className="apex-input" value={notes} onChange={(e) => setNotes(e.target.value)} />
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
          <button disabled={busy || patients.isLoading || !patients.data?.length} className="apex-btn-primary px-5 py-2 text-xs">
            {busy ? 'Scheduling…' : 'Schedule appointment'}
            <CalendarIcon size={14} />
          </button>
        </div>
      </form>
    </div>
  );
}
