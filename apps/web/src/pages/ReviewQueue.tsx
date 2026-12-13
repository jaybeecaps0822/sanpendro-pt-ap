import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, FileText, Search, Users } from 'lucide-react';
import { api } from '../lib/api';
import { Avatar } from '../components/AppShell';
import { Empty, Error } from './Dashboard';
import { BentoCard } from '../components/ui/BentoCard';
import { ListSkeleton } from '../components/ui/Skeleton';

type Review = {
  id: string;
  section: string;
  submittedAt: string | null;
  patient: { id: string; patientCode: string; fullName: string; medicalDiagnosis: string | null };
  author: { id: string; firstName: string; lastName: string; cohort: string | null };
};

const sectionName: Record<string, string> = {
  SUBJECTIVE: 'Subjective',
  OBJECTIVE: 'Objective',
  ASSESSMENT: 'Assessment',
  PLAN: 'Plan',
};

export function ReviewQueue() {
  const [search, setSearch] = useState('');
  const q = useQuery({
    queryKey: ['reviews', search],
    queryFn: () => api<Review[]>(`/reviews${search ? `?q=${encodeURIComponent(search)}` : ''}`),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Documentation review
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Submissions from your assigned students awaiting review.
          </p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="apex-input w-64 rounded-full pl-9"
            placeholder="Search patient or ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Metric label="Awaiting review" value={q.data?.length ?? '—'} icon={<FileText size={16} />} />
        <Metric
          label="Oldest submission"
          value={
            q.data?.[0]?.submittedAt
              ? new Date(q.data[0].submittedAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
              : '—'
          }
          icon={<Clock size={16} />}
        />
        <Metric
          label="Assigned students"
          value={new Set(q.data?.map((x) => x.author.id)).size || 0}
          icon={<Users size={16} />}
        />
      </div>

      <BentoCard className="overflow-hidden">
        <div className="hidden grid-cols-[1fr_.8fr_.8fr_.6fr] gap-3 bg-slate-50/80 px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-900/50 sm:grid">
          <span>Patient / section</span>
          <span>Student</span>
          <span>Submitted</span>
          <span />
        </div>
        {q.isLoading ? (
          <ListSkeleton rows={4} />
        ) : q.error ? (
          <Error text="Review queue could not be loaded." />
        ) : !q.data?.length ? (
          <Empty
            title="Review queue is clear"
            text="Submitted documentation from your students will appear here."
          />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {q.data.map((n) => (
              <div
                key={n.id}
                className="grid grid-cols-1 gap-2 px-5 py-4 transition hover:bg-slate-50/60 dark:hover:bg-white/5 sm:grid-cols-[1fr_.8fr_.8fr_.6fr] sm:items-center sm:gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="apex-chip bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">
                      {sectionName[n.section] ?? n.section}
                    </span>
                    <span className="text-[10px] text-slate-400">{n.patient.patientCode}</span>
                  </div>
                  <div className="mt-1 text-xs font-bold">{n.patient.fullName}</div>
                  <div className="mt-0.5 text-[10px] text-slate-400">
                    {n.patient.medicalDiagnosis || 'Diagnosis not entered'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Avatar size="small" user={{ firstName: n.author.firstName, lastName: n.author.lastName }} />
                  <div className="text-[11px] font-semibold">
                    {n.author.firstName} {n.author.lastName}
                    <div className="text-[10px] text-slate-400">{n.author.cohort || 'Student'}</div>
                  </div>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  {n.submittedAt
                    ? new Date(n.submittedAt).toLocaleString('en-PH', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })
                    : '—'}
                </div>
                <Link to={`/patients/${n.patient.id}`} className="apex-btn-primary px-3.5 py-2 text-[10px]">
                  Review
                  <ArrowRight size={12} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </BentoCard>
    </div>
  );
}

function Metric({ label, value, icon }: { label: string; value: any; icon: React.ReactNode }) {
  return (
    <BentoCard variant="clay" className="flex items-center gap-3 p-4">
      <div className="apex-clay-icon grid h-10 w-10 place-items-center rounded-xl bg-apex-wash text-apex-blue dark:bg-slate-800 dark:text-apex-teal">
        {icon}
      </div>
      <div>
        <div className="font-display text-xl font-semibold">{value}</div>
        <div className="text-[10px] text-[var(--text-secondary)]">{label}</div>
      </div>
    </BentoCard>
  );
}
