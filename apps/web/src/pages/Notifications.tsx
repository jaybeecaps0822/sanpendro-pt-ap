import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, ClipboardList } from 'lucide-react';
import { api } from '../lib/api';
import { Empty, Error } from './Dashboard';
import { useToast } from '../components/Toast';
import { BentoCard } from '../components/ui/BentoCard';
import { ListSkeleton } from '../components/ui/Skeleton';

type N = {
  id: string;
  title: string;
  body: string | null;
  type: string;
  readAt: string | null;
  createdAt: string;
};

export function Notifications() {
  const qc = useQueryClient();
  const toast = useToast();
  const q = useQuery({ queryKey: ['notifications'], queryFn: () => api<N[]>('/notifications') });

  const read = useMutation({
    mutationFn: (id: string) => api(`/notifications/${id}/read`, { method: 'PATCH' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const all = useMutation({
    mutationFn: () => api<{ count: number }>('/notifications/read-all', { method: 'PATCH' }),
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      toast(`${r.count} notification${r.count === 1 ? '' : 's'} marked as read.`);
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">Notifications</h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Stay up to date on tasks, reviews, and submissions.
          </p>
        </div>
        <button
          onClick={() => all.mutate()}
          disabled={all.isPending || !q.data?.some((n) => !n.readAt)}
          className="apex-btn-primary px-4 py-2 text-xs disabled:opacity-40"
        >
          <CheckCheck size={14} />
          Mark all as read
        </button>
      </div>

      <BentoCard className="divide-y divide-slate-100 overflow-hidden dark:divide-slate-800">
        {q.isLoading ? (
          <ListSkeleton rows={5} />
        ) : q.error ? (
          <Error text="Could not load notifications." />
        ) : !q.data?.length ? (
          <Empty
            title="You're all caught up"
            text="New task reminders, instructor feedback, and review updates will show here."
          />
        ) : (
          q.data.map((n) => (
            <button
              key={n.id}
              onClick={() => !n.readAt && read.mutate(n.id)}
              className={`flex w-full items-start gap-4 p-5 text-left transition hover:bg-slate-50/70 dark:hover:bg-white/5 ${
                !n.readAt ? 'bg-sky-50/50 dark:bg-apex-teal/10' : ''
              }`}
            >
              <div
                className={`apex-clay-icon grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${
                  n.type === 'CI_FEEDBACK' || n.type === 'REVIEW_UPDATE'
                    ? 'bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300'
                    : 'bg-apex-wash text-apex-blue dark:bg-slate-800 dark:text-apex-teal'
                }`}
              >
                {n.type === 'DEADLINE' || n.type === 'TASK_REMINDER' ? (
                  <ClipboardList size={17} />
                ) : (
                  <Bell size={17} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold">{n.title}</span>
                  {!n.readAt && <i className="h-2 w-2 rounded-full bg-apex-teal" />}
                </div>
                <p className="mt-1 text-[11px] leading-5 text-[var(--text-secondary)]">{n.body}</p>
                <span className="mt-2 block text-[10px] text-slate-400">
                  {new Date(n.createdAt).toLocaleString('en-PH', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </button>
          ))
        )}
      </BentoCard>
    </div>
  );
}
