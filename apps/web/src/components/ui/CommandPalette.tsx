import React, { useEffect, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  FilePlus2,
  Home,
  LogOut,
  Moon,
  Search,
  Sparkles,
  Sun,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { usePreferences } from '../../lib/preferences';

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Patients' | 'Actions' | 'Preferences';
  label: string;
  hint?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  onOpenProfile,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenProfile: () => void;
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { theme, toggleTheme, reducedMotion, toggleReducedMotion } = usePreferences();
  const ci = user?.role === 'CLINICAL_INSTRUCTOR';

  const patientsQ = useQuery({
    queryKey: ['patients', 'command'],
    queryFn: () =>
      api<{ id: string; fullName: string; patientCode: string; medicalDiagnosis: string | null }[]>('/patients'),
    enabled: open && Boolean(user),
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const go = (to: string) => () => {
      onOpenChange(false);
      navigate(to);
    };

    const base: CommandItem[] = [
      { id: 'nav-home', group: 'Navigation', label: 'Dashboard', hint: 'Bento Overview', icon: <Home size={16} />, onSelect: go('/dashboard') },
      { id: 'nav-patients', group: 'Navigation', label: 'Patient Records', hint: 'View all charts', icon: <Users size={16} />, onSelect: go('/patients') },
      { id: 'nav-tasks', group: 'Navigation', label: 'My Tasks', hint: 'Pending & completed', icon: <CheckSquare size={16} />, onSelect: go('/tasks') },
      { id: 'nav-calendar', group: 'Navigation', label: 'Task Calendar', hint: 'Schedule & deadlines', icon: <Calendar size={16} />, onSelect: go('/calendar') },
      { id: 'nav-notifications', group: 'Navigation', label: 'Notifications', hint: 'Activity & alerts', icon: <Bell size={16} />, onSelect: go('/notifications') },
    ];

    if (ci) {
      base.push(
        { id: 'nav-reviews', group: 'Navigation', label: 'Documentation Review', hint: 'Instructor queue', icon: <ClipboardCheck size={16} />, onSelect: go('/reviews') },
        { id: 'nav-students', group: 'Navigation', label: 'Student Management', hint: 'Assigned students', icon: <Users size={16} />, onSelect: go('/students') },
      );
    } else {
      base.push(
        {
          id: 'nav-clinical-instructor',
          group: 'Navigation',
          label: 'Clinical Instructor',
          hint: 'View or join your assigned group',
          icon: <Users size={16} />,
          onSelect: go('/students'),
        },
        {
          id: 'act-new-patient',
          group: 'Actions',
          label: 'New Patient Record',
          hint: 'Start PT examination',
          icon: <FilePlus2 size={16} />,
          onSelect: go('/patients/new'),
        },
      );
    }

    const patientMatches: CommandItem[] = (patientsQ.data ?? [])
      .filter((p) => {
        const q = query.trim().toLowerCase();
        if (!q) return false;
        return (
          p.fullName.toLowerCase().includes(q) ||
          p.patientCode.toLowerCase().includes(q) ||
          (p.medicalDiagnosis ?? '').toLowerCase().includes(q)
        );
      })
      .slice(0, 5)
      .map((p) => ({
        id: `pt-${p.id}`,
        group: 'Patients',
        label: p.fullName,
        hint: `${p.patientCode}${p.medicalDiagnosis ? ` · ${p.medicalDiagnosis}` : ''}`,
        icon: <Users size={16} />,
        onSelect: go(`/patients/${p.id}`),
      }));

    const prefs: CommandItem[] = [
      {
        id: 'pref-theme',
        group: 'Preferences',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: 'Toggle color theme',
        icon: theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />,
        onSelect: () => {
          toggleTheme();
          onOpenChange(false);
        },
      },
      {
        id: 'pref-motion',
        group: 'Preferences',
        label: reducedMotion ? 'Enable Standard Animations' : 'Enable Reduced Motion',
        hint: 'Accessibility setting',
        icon: <Sparkles size={16} />,
        onSelect: () => {
          toggleReducedMotion();
          onOpenChange(false);
        },
      },
      {
        id: 'act-profile',
        group: 'Actions',
        label: 'Profile Configuration',
        hint: 'Edit account & avatar',
        icon: <UserIcon size={16} />,
        onSelect: () => {
          onOpenChange(false);
          onOpenProfile();
        },
      },
      {
        id: 'act-logout',
        group: 'Actions',
        label: 'Sign out',
        hint: 'End current session',
        icon: <LogOut size={16} />,
        onSelect: async () => {
          onOpenChange(false);
          await signOut();
          navigate('/');
        },
      },
    ];

    const all = [...patientMatches, ...base, ...prefs];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.hint ?? '').toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [patientsQ.data, query, ci, theme, reducedMotion, navigate, onOpenChange, onOpenProfile, toggleTheme, toggleReducedMotion, signOut]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + items.length) % items.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      items[activeIndex]?.onSelect();
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-apex-navy/55 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out" />
        <Dialog.Content
          onKeyDown={handleKeyDown}
          aria-describedby={undefined}
          className="fixed left-1/2 top-[14%] z-[85] w-[min(94vw,600px)] -translate-x-1/2 overflow-hidden rounded-[1.75rem] border border-white/20 bg-white text-apex-navy shadow-2xl dark:border-slate-700 dark:bg-[#081e34] dark:text-slate-100"
        >
          <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
            <Search size={18} className="shrink-0 text-apex-teal" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patients, jump to pages, or toggle theme…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            <kbd className="hidden rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-400 sm:inline-block dark:border-slate-700 dark:bg-slate-800">
              ESC
            </kbd>
          </div>

          <div className="max-h-[360px] overflow-y-auto p-2">
            {items.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                No matching commands or patients found.
              </div>
            ) : (
              items.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.onSelect}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition ${
                      active
                        ? 'bg-apex-navy text-white dark:bg-apex-teal dark:text-apex-navy'
                        : 'text-apex-navy hover:bg-apex-wash/70 dark:text-slate-200 dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="shrink-0 opacity-85">{item.icon}</span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-bold">{item.label}</div>
                      {item.hint && (
                        <div className={`truncate text-[10px] ${active ? 'opacity-80' : 'text-slate-400'}`}>
                          {item.hint}
                        </div>
                      )}
                    </div>
                    <span className={`text-[9px] font-bold uppercase tracking-wider ${active ? 'opacity-80' : 'text-slate-400'}`}>
                      {item.group}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-[10px] text-slate-400 dark:border-slate-800 dark:bg-slate-900/40">
            <span>Use ↑↓ to navigate · Enter to select</span>
            <span>Ctrl + K</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
