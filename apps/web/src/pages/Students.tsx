import { useQuery } from '@tanstack/react-query';
import { FileText } from 'lucide-react';
import { api } from '../lib/api';
import { Avatar } from '../components/AppShell';
import { Empty, Error } from './Dashboard';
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

export function Students() {
  const q = useQuery({ queryKey: ['students'], queryFn: () => api<Student[]>('/students') });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
          Student management
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Review assigned students and their active caseload.
        </p>
      </div>

      {q.isLoading ? (
        <KpiSkeletonGrid count={3} />
      ) : q.error ? (
        <Error text="Could not load students." />
      ) : !q.data?.length ? (
        <BentoCard>
          <Empty title="No students assigned" text="Student accounts assigned to you will appear here." />
        </BentoCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {q.data.map((s) => (
            <BentoCard key={s.id} interactive variant="clay" className="p-5">
              <div className="flex items-center gap-3">
                <Avatar user={{ firstName: s.firstName, lastName: s.lastName }} />
                <div>
                  <h3 className="text-sm font-bold">
                    {s.firstName} {s.lastName}
                  </h3>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {s.cohort || 'Student'} · {s.studentFacultyId || 'No ID'}
                  </p>
                </div>
              </div>
              <p className="mt-3 truncate text-[11px] text-[var(--text-secondary)]">{s.email}</p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-apex-wash p-3 dark:bg-slate-800/70">
                  <div className="font-display text-xl font-semibold">{s._count.patients}</div>
                  <div className="text-[10px] text-[var(--text-secondary)]">Patients</div>
                </div>
                <div className="rounded-2xl bg-apex-wash p-3 dark:bg-slate-800/70">
                  <div className="font-display text-xl font-semibold">{s._count.tasksAssigned}</div>
                  <div className="text-[10px] text-[var(--text-secondary)]">Open tasks</div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-[11px] font-bold text-apex-teal">
                <FileText size={14} />
                Assigned clinical caseload
              </div>
            </BentoCard>
          ))}
        </div>
      )}
    </div>
  );
}
