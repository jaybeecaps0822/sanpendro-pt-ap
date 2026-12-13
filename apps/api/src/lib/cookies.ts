import { Response } from 'express';

const LEGACY_COOKIE = 'apex_refresh';
const STUDENT_COOKIE = 'apex_refresh_student';
const CI_COOKIE = 'apex_refresh_ci';

export type PanelRole = 'STUDENT' | 'CLINICAL_INSTRUCTOR';

function cookieNameForRole(role?: string | null): string {
  if (role === 'STUDENT') return STUDENT_COOKIE;
  if (role === 'CLINICAL_INSTRUCTOR') return CI_COOKIE;
  return LEGACY_COOKIE;
}

function parseCookieValue(cookieHeader: string | undefined, name: string): string | undefined {
  const value = cookieHeader
    ?.split(';')
    .map((x) => x.trim())
    .find((x) => x.startsWith(`${name}=`))
    ?.slice(name.length + 1);
  return value ? decodeURIComponent(value) : undefined;
}

export function readRefreshCookie(cookieHeader?: string, panelRole?: string | null): string | undefined {
  if (panelRole === 'STUDENT') {
    return parseCookieValue(cookieHeader, STUDENT_COOKIE) ?? parseCookieValue(cookieHeader, LEGACY_COOKIE);
  }
  if (panelRole === 'CLINICAL_INSTRUCTOR') {
    return parseCookieValue(cookieHeader, CI_COOKIE) ?? parseCookieValue(cookieHeader, LEGACY_COOKIE);
  }
  return (
    parseCookieValue(cookieHeader, LEGACY_COOKIE) ??
    parseCookieValue(cookieHeader, STUDENT_COOKIE) ??
    parseCookieValue(cookieHeader, CI_COOKIE)
  );
}

function cookieFlags(res: Response) {
  const req = (res as any).req;
  const isHttps = Boolean(req?.secure || req?.headers?.['x-forwarded-proto'] === 'https');
  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: (isHttps ? 'none' : 'lax') as 'none' | 'lax',
    path: '/api/auth',
  };
}

export function setRefreshCookie(res: Response, token: string, remember = false, role?: string | null) {
  const maxAge = remember ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
  res.cookie(cookieNameForRole(role), token, { ...cookieFlags(res), maxAge });
}

export function clearRefreshCookie(res: Response, role?: string | null) {
  const flags = cookieFlags(res);
  if (role === 'STUDENT' || role === 'CLINICAL_INSTRUCTOR') {
    res.clearCookie(cookieNameForRole(role), flags);
    return;
  }
  res.clearCookie(LEGACY_COOKIE, flags);
  res.clearCookie(STUDENT_COOKIE, flags);
  res.clearCookie(CI_COOKIE, flags);
}
