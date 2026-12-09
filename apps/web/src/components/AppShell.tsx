import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { Brand } from './Brand';
import { Icon } from './Icons';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { ProfileModal } from './ProfileModal';

const links = [
  { to: '/dashboard', label: 'Home', icon: 'home' },
  { to: '/patients', label: 'Patient Records', icon: 'patient' },
  { to: '/tasks', label: 'My Tasks', icon: 'task' },
  { to: '/notifications', label: 'Notifications', icon: 'bell' },
];

import { useState } from 'react';
export function AppShell() {
  const { user, signOut, setUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const nav = useNavigate();
  const location = useLocation();
  const ci = user?.role === 'CLINICAL_INSTRUCTOR';
  const notificationsQ = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api<{ id: string; readAt: string | null }[]>('/notifications'),
    enabled: Boolean(user),
  });
  const unreadCount = (notificationsQ.data ?? []).filter((n) => !n.readAt).length;
  const navLinks = ci
    ? [...links, { to: '/reviews', label: 'Documentation Review', icon: 'file' }, { to: '/calendar', label: 'Task Calendar', icon: 'calendar' }]
    : [...links, { to: '/calendar', label: 'Task Calendar', icon: 'calendar' }];
  const title = navLinks.find((l) => location.pathname.startsWith(l.to))?.label ?? 'APEX';
  const doLogout = async () => { await signOut(); nav('/'); };
  const submitQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = quickSearch.trim();
    nav(term ? `/patients?q=${encodeURIComponent(term)}` : '/patients');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-apex-navy via-[#063659] to-apex-blue text-white lg:flex">
      <aside className="hidden min-h-screen w-[274px] shrink-0 flex-col rounded-r-[2.5rem] bg-apex-navy px-5 py-7 text-white shadow-xl lg:flex lg:border-r lg:border-white/10">
        <div className="px-2"><Brand light /></div>
        <div className="mt-8 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-white/45">Workspace</div>
        <nav className="mt-3 flex flex-col gap-2">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-[13px] font-bold transition ${
                  isActive ? 'bg-white text-apex-navy shadow' : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon name={l.icon} />
              {l.label}
              {l.to === '/notifications' && unreadCount > 0 && (
                <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-apex-teal px-1 text-[10px] text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        {ci && (
          <>
            <div className="mt-8 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-white/45">
              Clinical instructor
            </div>
            <NavLink
              to="/students"
              className={({ isActive }) =>
                `mt-3 flex items-center gap-3 rounded-2xl px-4 py-3 text-[13px] font-bold transition ${
                  isActive ? 'bg-white text-apex-navy' : 'text-white/75 hover:bg-white/10'
                }`
              }
            >
              <Icon name="users" />
              Student Management
            </NavLink>
          </>
        )}
        <div className="mt-auto rounded-3xl border border-white/10 bg-white/5 p-4">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            title="Edit profile"
            className="flex w-full items-center gap-3 rounded-2xl p-1 text-left transition hover:bg-white/10"
          >
            <Avatar user={user} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12px] font-bold">{user?.fullName}</div>
              <div className="mt-1 text-[10px] text-white/60">
                {ci ? 'Clinical Instructor' : user?.cohort ?? 'Student'}
              </div>
            </div>
          </button>
          <button
            onClick={doLogout}
            className="mt-3 flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left text-[11px] font-bold text-white/65 hover:bg-white/10 hover:text-white"
          >
            <Icon name="logout" size={15} />
            Sign out
          </button>
        </div>
      </aside>

      {/* mobile top bar and drawer */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-100 bg-white px-4 text-apex-navy shadow-sm lg:hidden">
        <Brand compact />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            aria-label="Profile settings"
            className="rounded-full transition hover:ring-2 hover:ring-apex-teal"
          >
            <Avatar user={user} size="small" />
          </button>
          <button aria-label="Notifications" onClick={() => nav('/notifications')} className="relative rounded-full p-2">
            <Icon name="bell" />
            {unreadCount > 0 && <i className="absolute right-1 top-1 h-2 w-2 rounded-full bg-apex-teal" />}
          </button>
          <button aria-label="Open menu" onClick={() => setOpen(!open)} className="rounded-full p-2">
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)}>
          <div
            className="absolute right-0 top-0 h-full w-[min(84vw,340px)] rounded-l-[2rem] bg-apex-navy p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between">
              <Brand light compact />
              <button onClick={() => setOpen(false)} aria-label="Close menu">
                <Icon name="close" />
              </button>
            </div>
            <div className="mt-8 flex flex-col gap-2">
              {navLinks.map((l) => (
                <NavLink
                  onClick={() => setOpen(false)}
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold ${
                      isActive ? 'bg-white text-apex-navy' : 'text-white/80 hover:bg-white/10'
                    }`
                  }
                >
                  <Icon name={l.icon} />
                  {l.label}
                </NavLink>
              ))}
              {ci && (
                <NavLink
                  onClick={() => setOpen(false)}
                  to="/students"
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-white/80"
                >
                  <Icon name="users" />
                  Student Management
                </NavLink>
              )}
            </div>
            <button onClick={doLogout} className="mt-8 flex items-center gap-3 px-4 py-3 text-sm font-bold text-white/70">
              <Icon name="logout" />
              Sign out
            </button>
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 pb-24 pt-[68px] lg:pb-8 lg:pt-0">
        <div className="mx-auto max-w-[1480px] px-4 pb-8 pt-5 sm:px-6 md:px-8 lg:pt-8">
          <div className="mb-5 hidden items-center justify-between lg:flex">
            <div>
              <div className="text-xs font-bold uppercase tracking-[.18em] text-apex-teal">
                San Pedro College · Physical Therapy
              </div>
              <h1 className="mt-1 font-display text-3xl font-semibold text-white">{title}</h1>
            </div>
            <div className="flex items-center gap-3">
              <form onSubmit={submitQuickSearch} className="relative">
                <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-apex-blue/60" />
                <input
                  aria-label="Search patients"
                  className="w-56 rounded-full border-0 bg-white py-2.5 pl-9 pr-4 text-xs text-apex-navy outline-none ring-1 ring-slate-200 focus:ring-apex-teal"
                  placeholder="Search patients by name or ID…"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                />
              </form>
              <button
                onClick={() => nav('/notifications')}
                aria-label="Notifications"
                className="relative rounded-full bg-white p-2.5 text-apex-navy shadow-sm"
              >
                <Icon name="bell" size={17} />
                {unreadCount > 0 && <i className="absolute right-2 top-2 h-2 w-2 rounded-full bg-apex-teal" />}
              </button>
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                aria-label="Open profile configuration"
                title="Profile settings"
                className="rounded-full transition hover:ring-2 hover:ring-apex-teal"
              >
                <Avatar user={user} />
              </button>
            </div>
          </div>
          <Outlet />
        </div>
      </main>

      <nav className="fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/70 bg-white/90 p-1.5 shadow-pill backdrop-blur-xl lg:hidden">
        {[
          { to: '/tasks', label: 'Tasks', icon: 'task' },
          { to: '/dashboard', label: 'Home', icon: 'home' },
          { to: '/notifications', label: 'Notifications', icon: 'bell' },
        ].map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              `flex min-w-[76px] flex-col items-center gap-0.5 rounded-full px-4 py-2 text-[9px] font-bold ${
                isActive ? 'bg-apex-navy text-white' : 'text-apex-blue/70'
              }`
            }
          >
            <Icon name={l.icon} size={17} />
            {l.label}
          </NavLink>
        ))}
      </nav>

      {profileOpen && user && (
        <ProfileModal
          user={user}
          onClose={() => setProfileOpen(false)}
          onSaved={(updated) => setUser(updated)}
        />
      )}
    </div>
  );
}

export function Avatar({ user, size = 'normal' }: { user: any; size?: 'normal' | 'small' }) {
  const colors = ['bg-apex-teal', 'bg-amber-500', 'bg-violet-500', 'bg-rose-500', 'bg-sky-600'];
  const index = (user?.fullName?.charCodeAt(0) ?? 0) % colors.length;
  const initials = `${user?.firstName?.[0] ?? 'A'}${user?.lastName?.[0] ?? 'P'}`;
  const dim = size === 'small' ? 'h-8 w-8 text-[10px]' : 'h-10 w-10 text-xs';
  if (user?.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user?.fullName ?? 'Profile'}
        className={`${dim} shrink-0 rounded-full object-cover ring-2 ring-white/30`}
      />
    );
  }
  return (
    <div
      className={`${dim} grid shrink-0 place-items-center rounded-full ${colors[index]} font-bold text-white ring-2 ring-white/20`}
    >
      {initials}
    </div>
  );
}
