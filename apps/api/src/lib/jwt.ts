import jwt from 'jsonwebtoken';
import { env } from '../env';

export interface AccessPayload { sub: string; role: string; email: string; }
export interface RefreshPayload { sub: string; tid: string; }

export function signAccessToken(p: AccessPayload) {
  return jwt.sign(p, env.jwtAccessSecret, { expiresIn: '15m' });
}
export function signRefreshToken(p: RefreshPayload, expiresInDays = 7) {
  return jwt.sign(p, env.jwtRefreshSecret, { expiresIn: `${expiresInDays}d` });
}
export function verifyAccessToken(token: string): AccessPayload {
  return jwt.verify(token, env.jwtAccessSecret) as AccessPayload;
}
export function verifyRefreshToken(token: string): RefreshPayload {
  return jwt.verify(token, env.jwtRefreshSecret) as RefreshPayload;
}
