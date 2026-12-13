import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { loginSchema, registerSchema, forgotPasswordSchema, resetPasswordSchema, profileUpdateSchema } from '@apex/shared';
import * as authService from '../services/authService';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import { clearRefreshCookie, readRefreshCookie, setRefreshCookie } from '../lib/cookies';

const ctx = (req: any) => ({
  ip: req.ip ?? req.socket?.remoteAddress ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many sign-in attempts — try again in 15 minutes' } });
const refreshLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 120, standardHeaders: true, legacyHeaders: false,
  skip: (req) => !String(req.headers.cookie ?? '').includes('apex_refresh='),
  message: { error: 'Too many session refreshes — please sign in again' } });

function getPanelParam(req: any): string | undefined {
  const raw = req.query?.panel ?? req.body?.panel ?? req.headers?.['x-apex-panel'];
  const val = String(raw ?? '').trim().toUpperCase();
  if (val === 'STUDENT' || val === 'CLINICAL_INSTRUCTOR') return val;
  return undefined;
}

export const authRouter = Router();

authRouter.post('/register', authLimiter, asyncHandler(async (req: any, res: any) => {
  const input = registerSchema.parse(req.body);
  const result = await authService.register(input, ctx(req));
  setRefreshCookie(res, result.refreshToken, false, result.user.role);
  res.status(201).json({ user: result.user, accessToken: result.accessToken });
}));

authRouter.post('/login', loginLimiter, asyncHandler(async (req: any, res: any) => {
  const input = loginSchema.parse(req.body);
  const result = await authService.login(input, ctx(req));
  setRefreshCookie(res, result.refreshToken, !!input.rememberMe, result.user.role);
  res.json({ user: result.user, accessToken: result.accessToken });
}));

authRouter.post('/refresh', refreshLimiter, asyncHandler(async (req: any, res: any) => {
  const panel = getPanelParam(req);
  const rawToken = readRefreshCookie(req.headers.cookie, panel) ?? req.body?.refreshToken;
  if (!rawToken) return res.status(204).end();
  const result = await authService.refresh(rawToken, ctx(req));
  setRefreshCookie(res, result.refreshToken, true, result.user.role);
  res.json({ user: result.user, accessToken: result.accessToken });
}));

authRouter.post('/logout', asyncHandler(async (req: any, res: any) => {
  const panel = getPanelParam(req);
  const result = await authService.logout(readRefreshCookie(req.headers.cookie, panel) ?? req.body?.refreshToken, ctx(req));
  clearRefreshCookie(res, panel);
  res.json(result);
}));

authRouter.get('/me', requireAuth, asyncHandler(async (req: AuthedRequest, res: any) => {
  res.json(await authService.me(req.user!.id));
}));

authRouter.patch('/profile', requireAuth, asyncHandler(async (req: AuthedRequest, res: any) => {
  const input = profileUpdateSchema.parse(req.body);
  res.json(await authService.updateProfile(req.user!.id, input));
}));

authRouter.post('/forgot-password', authLimiter, asyncHandler(async (req: any, res: any) => {
  const { email } = forgotPasswordSchema.parse(req.body);
  res.json(await authService.forgotPassword(email, ctx(req)));
}));

authRouter.post('/reset-password', authLimiter, asyncHandler(async (req: any, res: any) => {
  const { token, password } = resetPasswordSchema.parse(req.body);
  res.json(await authService.resetPassword(token, password));
}));

authRouter.post('/verify-email', authLimiter, asyncHandler(async (req: any, res: any) => {
  const token = String(req.body?.token ?? '');
  res.json(await authService.verifyEmail(token));
}));
