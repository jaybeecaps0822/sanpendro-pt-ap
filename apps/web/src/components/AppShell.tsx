import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  Command,
  ExternalLink,
  Home,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { usePreferences } from '../lib/preferences';
import { api } from '../lib/api';
import { Brand } from './Brand';
import { ProfileModal } from './ProfileModal';
import { CommandPalette } from './ui/CommandPalette';

const links = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/patients', label: 'Patient Records', icon: Users },
  { to: '/tasks', label: 'My Tasks', icon: CheckSquare },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

export function AppShell() {
  const { user, signOut, setUser } = useAuth();
  const { theme, toggleTheme, reducedMotion, toggleReducedMotion, sidebarCollapsed, toggleSidebar } =
    usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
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
    ? [
        ...links,
        { to: '/reviews', label: 'Documentation Review', icon: ClipboardCheck },
        { to: '/calendar', label: 'Task Calendar', icon: Calendar },
      ]
    : [
        ...links,
        { to: '/students', label: 'Clinical Instructor', icon: Users },
        { to: '/calendar', label: 'Task Calendar', icon: Calendar },
      ];

  const title = navLinks.find((l) => location.pathname.startsWith(l.to))?.label ?? 'APEX';
  const doLogout = async () => {
    await signOut();
    nav('/');
  };

  const submitQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = quickSearch.trim();
    nav(term ? `/patients?q=${encodeURIComponent(term)}` : '/patients');
  };

  return (
    <div className="apex-mesh-bg min-h-screen text-[var(--text-primary)] lg:flex">
      {/* Desktop collapsible sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 88 : 272 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="sticky top-0 hidden h-screen shrink-0 flex-col rounded-r-[2rem] bg-apex-navy px-3.5 py-6 text-white shadow-xl lg:flex lg:border-r lg:border-white/10"
      >
        <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-between px-2'}`}>
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={toggleSidebar}
              title="Expand sidebar"
              className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10 font-display text-lg font-bold text-white transition hover:bg-white/20"
            >
              a<span className="text-apex-teal">!</span>
            </button>
          ) : (
            <>
              <Brand light />
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="rounded-xl p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
              >
                <PanelLeftClose size={17} />
              </button>
            </>
          )}
        </div>

        {sidebarCollapsed && (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="mx-auto mt-3 rounded-xl p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <PanelLeftOpen size={16} />
          </button>
        )}

        {!sidebarCollapsed && (
          <div className="mt-7 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-white/45">
            Workspace
          </div>
        )}

        <nav className="mt-3 flex flex-col gap-1.5" aria-label="Main navigation">
          {navLinks.map((l) => {
            const IconComp = l.icon;
            return (
              <NavLink
                key={l.to}
                to={l.to}
                title={sidebarCollapsed ? l.label : undefined}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13px] font-bold transition ${
                    sidebarCollapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-white text-apex-navy shadow-md'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <IconComp size={18} className="shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{l.label}</span>}
                {l.to === '/notifications' && unreadCount > 0 && (
                  <span
                    className={`${
                      sidebarCollapsed ? 'absolute right-2 top-1.5 h-4 min-w-4 px-1 text-[9px]' : 'ml-auto h-5 min-w-5 px-1.5 text-[10px]'
                    } grid place-items-center rounded-full bg-apex-teal font-bold text-white`}
                  >
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {ci && (
          <>
            {!sidebarCollapsed && (
              <div className="mt-7 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-white/45">
                Clinical Instructor
              </div>
            )}
            <NavLink
              to="/students"
              title={sidebarCollapsed ? 'Student Management' : undefined}
              className={({ isActive }) =>
                `mt-2.5 flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13px] font-bold transition ${
                  sidebarCollapsed ? 'justify-center' : ''
                } ${
                  isActive
                    ? 'bg-white text-apex-navy shadow-md'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Users size={18} className="shrink-0" />
              {!sidebarCollapsed && <span className="truncate">Student Management</span>}
            </NavLink>
          </>
        )}

        {/* Bottom user & quick controls */}
        <div className="mt-auto space-y-2 rounded-3xl border border-white/10 bg-white/5 p-3">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            title="Edit profile"
            className={`flex w-full items-center gap-3 rounded-2xl p-1 text-left transition hover:bg-white/10 ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <Avatar user={user} />
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-bold">{user?.fullName}</div>
                <div className="mt-0.5 text-[10px] text-white/60">
                  {ci ? 'Clinical Instructor' : user?.cohort ?? 'Student'}
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={doLogout}
            title="Sign out"
            className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[11px] font-bold text-white/70 transition hover:bg-white/10 hover:text-white ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut size={15} />
            {!sidebarCollapsed && <span>Sign out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Mobile top bar */}
      <header className="apex-glass fixed inset-x-0 top-0 z-30 flex h-[64px] items-center justify-between px-4 lg:hidden">
        <Brand compact />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open command palette"
            className="rounded-full p-2 text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Search size={18} />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-full p-2 text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            onClick={() => nav('/notifications')}
            aria-label="Notifications"
            className="relative rounded-full p-2 text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Bell size={18} />
            {unreadCount > 0 && <i className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-apex-teal" />}
          </button>
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            aria-label="Profile settings"
            className="rounded-full"
          >
            <Avatar user={user} size="small" />
          </button>
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-full p-2 text-[var(--text-primary)]"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)}>
          <div
            className="absolute right-0 top-0 flex h-full w-[min(84vw,330px)] flex-col rounded-l-[2rem] bg-apex-navy p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <Brand light compact />
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-full p-1.5 hover:bg-white/10">
                <X size={20} />
              </button>
            </div>
            <div className="mt-7 flex flex-col gap-1.5">
              {navLinks.map((l) => {
                const IconComp = l.icon;
                return (
                  <NavLink
                    onClick={() => setMobileOpen(false)}
                    key={l.to}
                    to={l.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold ${
                        isActive ? 'bg-white text-apex-navy' : 'text-white/80 hover:bg-white/10'
                      }`
                    }
                  >
                    <IconComp size={18} />
                    {l.label}
                  </NavLink>
                );
              })}
              {ci && (
                <NavLink
                  onClick={() => setMobileOpen(false)}
                  to="/students"
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-white/80 hover:bg-white/10"
                >
                  <Users size={18} />
                  Student Management
                </NavLink>
              )}
            </div>
            <div className="mt-auto space-y-2 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={toggleReducedMotion}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-white/80 hover:bg-white/10"
              >
                <span className="flex items-center gap-2">
                  <Sparkles size={15} />
                  Reduced motion
                </span>
                <span className="text-[10px] text-apex-teal">{reducedMotion ? 'ON' : 'OFF'}</span>
              </button>
              <button
                onClick={doLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-bold text-white/75 hover:bg-white/10"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content area */}
      <main className="min-w-0 flex-1 pb-24 pt-[64px] lg:pb-10 lg:pt-0">
        <div className="mx-auto max-w-[1480px] px-4 pb-8 pt-5 sm:px-6 md:px-8 lg:pt-6">
          {/* Desktop Glass Command Bar */}
          <div className="apex-glass mb-6 hidden items-center justify-between rounded-3xl px-5 py-3 shadow-sm lg:flex">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[.18em] text-apex-teal">
                San Pedro College · Physical Therapy
              </div>
              <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">{title}</h1>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  window.open(
                    ci ? '/student' : '/instructor',
                    ci ? 'apex-student-window' : 'apex-instructor-window',
                    'width=1200,height=850',
                  )
                }
                title={ci ? 'Open Student Panel in a new window' : 'Open Instructor Panel in a new window'}
                className="inline-flex items-center gap-1.5 rounded-full border border-apex-teal/40 bg-apex-teal/10 px-3 py-2 text-[11px] font-bold text-apex-teal transition hover:bg-apex-teal/20"
              >
                <ExternalLink size={13} />
                <span>{ci ? 'Student Window' : 'Instructor Window'}</span>
              </button>

              <form onSubmit={submitQuickSearch} className="relative">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  aria-label="Search patients"
                  className="w-56 rounded-full border border-slate-200/80 bg-white/80 py-2 pl-9 pr-4 text-xs text-apex-navy outline-none transition focus:w-64 focus:border-apex-teal focus:ring-2 focus:ring-apex-teal/25 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
                  placeholder="Search patients by name or ID…"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                />
              </form>

              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                title="Open Command Palette (Ctrl + K)"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3.5 py-2 text-[11px] font-bold text-slate-600 transition hover:border-apex-teal hover:text-apex-navy dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:text-white"
              >
                <Command size={13} />
                <span>Quick Jump</span>
                <kbd className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  Ctrl K
                </kbd>
              </button>

              <button
                type="button"
                onClick={toggleReducedMotion}
                aria-label={reducedMotion ? 'Disable reduced motion' : 'Enable reduced motion'}
                title={reducedMotion ? 'Reduced motion: ON' : 'Reduced motion: OFF'}
                className={`rounded-full p-2.5 transition ${
                  reducedMotion
                    ? 'bg-apex-teal/20 text-apex-teal ring-1 ring-apex-teal/40'
                    : 'bg-white/80 text-slate-600 hover:text-apex-navy dark:bg-slate-900/70 dark:text-slate-300'
                }`}
              >
                <Sparkles size={16} />
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="rounded-full bg-white/80 p-2.5 text-slate-700 shadow-sm transition hover:text-apex-navy dark:bg-slate-900/70 dark:text-amber-300"
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>

              <button
                type="button"
                onClick={() => nav('/notifications')}
                aria-label="Notifications"
                className="relative rounded-full bg-white/80 p-2.5 text-slate-700 shadow-sm transition hover:text-apex-navy dark:bg-slate-900/70 dark:text-slate-200"
              >
                <Bell size={16} />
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

          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile bottom floating pill nav */}
      <nav className="apex-glass fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full p-1.5 shadow-pill lg:hidden">
        {[
          { to: '/tasks', label: 'Tasks', icon: CheckSquare },
          { to: '/dashboard', label: 'Home', icon: Home },
          { to: '/patients', label: 'Patients', icon: Users },
          { to: '/notifications', label: 'Alerts', icon: Bell },
        ].map((l) => {
          const IconComp = l.icon;
          return (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `flex min-w-[68px] flex-col items-center gap-0.5 rounded-full px-3 py-2 text-[9px] font-bold transition ${
                  isActive
                    ? 'bg-apex-navy text-white dark:bg-apex-teal dark:text-apex-navy'
                    : 'text-[var(--text-secondary)]'
                }`
              }
            >
              <IconComp size={16} />
              {l.label}
            </NavLink>
          );
        })}
      </nav>

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        onOpenProfile={() => setProfileOpen(true)}
      />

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
      className={`${dim} grid shrink-0 place-items-center rounded-full ${colors[index]} font-bold text-white ring-2 ring-white/25`}
    >
      {initials}
    </div>
  );
}
