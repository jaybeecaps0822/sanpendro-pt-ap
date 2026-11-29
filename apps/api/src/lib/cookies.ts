import { Response } from 'express';
const COOKIE = 'apex_refresh';
export function readRefreshCookie(cookieHeader?: string) {
  const value = cookieHeader?.split(';').map((x) => x.trim()).find((x) => x.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  return value ? decodeURIComponent(value) : undefined;
}
export function setRefreshCookie(res: Response, token: string, remember = false) {
  const maxAge = remember ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
  res.cookie(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/auth', maxAge });
}
export function clearRefreshCookie(res: Response) {
  res.clearCookie(COOKIE, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/auth' });
}
