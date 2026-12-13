import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, getPanelRole, refreshSession, setAccessToken, setPanelRole } from './api';

export type User = {
  id: string;
  email: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  fullName: string;
  role: 'STUDENT' | 'CLINICAL_INSTRUCTOR';
  studentFacultyId?: string | null;
  cohort?: string | null;
  emailVerifiedAt?: string | null;
  avatarSeed?: string;
  avatarUrl?: string | null;
  age?: number | null;
  birthday?: string | null;
  contactNumber?: string | null;
  invitationCode?: string | null;
  clinicalInstructor?: { id: string; firstName: string; lastName: string; email: string } | null;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string, remember: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (u: User | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshSession()
      .then((r) => {
        if (r?.accessToken && r.user) {
          setAccessToken(r.accessToken);
          setPanelRole(r.user.role);
          setUser(r.user);
        }
      })
      .catch(() => {
        setAccessToken(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      setUser,
      async signIn(email, password, remember) {
        const r = await api<{ user: User; accessToken: string }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password, rememberMe: remember }),
        });
        setAccessToken(r.accessToken);
        setPanelRole(r.user.role);
        setUser(r.user);
      },
      async signOut() {
        const panel = user?.role ?? getPanelRole();
        try {
          await api('/auth/logout', {
            method: 'POST',
            body: JSON.stringify({ panel }),
          });
        } catch {
          /* locally clear regardless */
        }
        setAccessToken(null);
        setPanelRole(null);
        setUser(null);
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
