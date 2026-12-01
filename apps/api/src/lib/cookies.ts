import { Response } from 'express';
const COOKIE = 'apex_refresh';
export function readRefreshCookie(cookieHeader?: string) {
  const value = cookieHeader?.split(';').map((x) => x.trim()).find((x) => x.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  return value ? decodeURIComponent(value) : undefined;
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
export function setRefreshCookie(res: Response, token: string, remember = false) {
  const maxAge = remember ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
  res.cookie(COOKIE, token, { ...cookieFlags(res), maxAge });
}
export function clearRefreshCookie(res: Response) {
  res.clearCookie(COOKIE, cookieFlags(res));
}
