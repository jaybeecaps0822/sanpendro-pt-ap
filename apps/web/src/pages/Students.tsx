import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, KeyRound, RefreshCw, UserMinus } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Avatar } from '../components/AppShell';
import { useToast } from '../components/Toast';
import { Empty, Error as ErrorMessage } from './Dashboard';
import { BentoCard } from '../components/ui/BentoCard';
import { KpiSkeletonGrid } from '../components/ui/Skeleton';

type Student = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentFacultyId: string | null;
  cohort: string | null;
  _count: { patients: number; tasksAssigned: number };
};

type ClinicalInstructor = {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string;
  studentFacultyId: string | null;
};

export function Students() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const ci = user?.role === 'CLINICAL_INSTRUCTOR';
  const [joinCode, setJoinCode] = useState('');
  const [joinBusy, setJoinBusy] = useState(false);
  const [removeBusy, setRemoveBusy] = useState<string | null>(null);
  const [regenerateBusy, setRegenerateBusy] = useState(false);

  const students = useQuery({
    queryKey: ['students'],
    queryFn: () => api<Student[]>('/students'),
    enabled: ci,
  });
  const code = useQuery({
    queryKey: ['student-invitation-code'],
    queryFn: () => api<{ invitationCode: string }>('/students/invitation-code'),
    enabled: ci,
  });
  const assignment = useQuery({
    queryKey: ['student-clinical-instructor'],
    queryFn: () => api<{ clinicalInstructor: ClinicalInstructor | null }>('/students/assignment'),
    enabled: Boolean(user) && !ci,
  });

  const copyCode = async () => {
    if (!code.data?.invitationCode) return;
    try {
      await navigator.clipboard.writeText(code.data.invitationCode);
      toast('Invitation code copied.');
    } catch {
      toast('Could not copy the code. Select it and copy manually.', 'error');
    }
  };

  const regenerateCode = async () => {
    setRegenerateBusy(true);
    try {
      const result = await api<{ invitationCode: string }>('/students/invitation-code/regenerate', {
        method: 'POST',
      });
      queryClient.setQueryData(['student-invitation-code'], result);
      toast('Invitation code regenerated.');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not regenerate the invitation code.', 'error');
    } finally {
      setRegenerateBusy(false);
    }
  };

  const removeStudent = async (student: Student) => {
    if (!window.confirm(`Remove ${student.firstName} ${student.lastName} from your supervised students?`)) return;
    setRemoveBusy(student.id);
    try {
      await api(`/students/${encodeURIComponent(student.id)}`, { method: 'DELETE' });
      await queryClient.invalidateQueries({ queryKey: ['students'] });
      toast(`${student.firstName} ${student.lastName} was removed from your group.`);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not remove the student.', 'error');
    } finally {
      setRemoveBusy(null);
    }
  };

  const joinGroup = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setJoinBusy(true);
    try {
      const result = await api<{ clinicalInstructor: ClinicalInstructor }>('/students/join', {
        method: 'POST',
        body: JSON.stringify({ invitationCode: joinCode }),
      });
      setUser({ ...user, clinicalInstructor: result.clinicalInstructor });
      await queryClient.invalidateQueries({ queryKey: ['student-clinical-instructor'] });
      setJoinCode('');
      toast('Clinical instructor assignment updated.');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not join that clinical instructor group.', 'error');
    } finally {
      setJoinBusy(false);
    }
  };

  if (!ci) {
    const instructor = assignment.data?.clinicalInstructor;
    return (
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">Clinical instructor</h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Join your assigned clinical instructor group with the invitation code they shared.
          </p>
        </div>

        {assignment.isLoading ? (
          <KpiSkeletonGrid count={1} />
        ) : assignment.error ? (
          <ErrorMessage text="Could not load your clinical instructor assignment." />
        ) : (
          <BentoCard className="p-5 sm:p-6">
            {instructor ? (
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <Avatar user={{ firstName: instructor.firstName, lastName: instructor.lastName }} />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[.16em] text-apex-teal">
                      Assigned clinical instructor
                    </p>
                    <h3 className="mt-1 text-lg font-bold">
                      {instructor.firstName} {instructor.middleName ? `${instructor.middleName} ` : ''}
                      {instructor.lastName}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{instructor.email}</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  Assignment active
                </span>
              </div>
            ) : (
              <div className="rounded-2xl bg-apex-wash p-4 text-xs text-[var(--text-secondary)] dark:bg-slate-800/70">
                You are not assigned to a clinical instructor yet.
              </div>
            )}

            <form onSubmit={joinGroup} className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-700">
              <label className="apex-label" htmlFor="clinical-instructor-code">
                {instructor ? 'Change using another invitation code' : 'Invitation code'}
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  id="clinical-instructor-code"
                  className="apex-input uppercase"
                  required
                  minLength={8}
                  maxLength={12}
                  value={joinCode}
                  onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
                  placeholder="Enter 8-character code"
                />
                <button disabled={joinBusy || !joinCode.trim()} className="apex-btn-primary px-5 py-2 text-xs">
                  {joinBusy ? 'Joining…' : instructor ? 'Change instructor' : 'Join group'}
                </button>
              </div>
            </form>
          </BentoCard>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">Student management</h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Share your invitation code and manage your officially assigned students.
        </p>
      </div>

      <BentoCard className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold">
              <KeyRound size={16} className="text-apex-teal" />
              Your invitation code
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              Students join your group by entering this code.
            </p>
          </div>
          {code.isLoading ? (
            <div className="h-10 w-40 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          ) : code.error ? (
            <span className="text-xs font-semibold text-rose-600">Could not load invitation code.</span>
          ) : (
            <div className="flex items-center gap-2">
              <code className="rounded-xl border border-slate-200 bg-apex-wash px-4 py-2 text-base font-bold tracking-[.22em] text-apex-navy dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                {code.data?.invitationCode}
              </code>
              <button type="button" onClick={copyCode} aria-label="Copy invitation code" className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                <Copy size={17} />
              </button>
              <button
                type="button"
                disabled={regenerateBusy}
                onClick={regenerateCode}
                aria-label="Regenerate invitation code"
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50 dark:hover:bg-slate-800"
              >
                <RefreshCw size={17} className={regenerateBusy ? 'animate-spin' : ''} />
              </button>
            </div>
          )}
        </div>
      </BentoCard>

      {students.isLoading ? (
        <KpiSkeletonGrid count={3} />
      ) : students.error ? (
        <ErrorMessage text="Could not load students." />
      ) : !students.data?.length ? (
        <BentoCard>
          <Empty title="No students assigned" text="Students who join with your invitation code will appear here." />
        </BentoCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {students.data.map((student) => (
            <BentoCard key={student.id} interactive variant="clay" className="p-5">
              <div className="flex items-center gap-3">
                <Avatar user={{ firstName: student.firstName, lastName: student.lastName }} />
                <div>
                  <h3 className="text-sm font-bold">
                    {student.firstName} {student.lastName}
                  </h3>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {student.cohort || 'Student'} · {student.studentFacultyId || 'No ID'}
                  </p>
                </div>
              </div>
              <p className="mt-3 truncate text-[11px] text-[var(--text-secondary)]">{student.email}</p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-apex-wash p-3 dark:bg-slate-800/70">
                  <div className="font-display text-xl font-semibold">{student._count.patients}</div>
                  <div className="text-[10px] text-[var(--text-secondary)]">Patients</div>
                </div>
                <div className="rounded-2xl bg-apex-wash p-3 dark:bg-slate-800/70">
                  <div className="font-display text-xl font-semibold">{student._count.tasksAssigned}</div>
                  <div className="text-[10px] text-[var(--text-secondary)]">Open tasks</div>
                </div>
              </div>
              <button
                type="button"
                disabled={removeBusy === student.id}
                onClick={() => removeStudent(student)}
                className="mt-4 flex items-center gap-2 text-[11px] font-bold text-rose-600 hover:text-rose-700 disabled:opacity-50"
              >
                <UserMinus size={14} />
                {removeBusy === student.id ? 'Removing…' : 'Remove from my group'}
              </button>
            </BentoCard>
          ))}
        </div>
      )}
    </div>
  );
}
