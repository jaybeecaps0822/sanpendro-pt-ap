import crypto from 'crypto';
import { prisma } from '../prisma';
import { env } from '../env';
import { hashPassword, verifyPassword } from '../lib/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/jwt';
import { sendMail } from '../lib/mailer';
import { audit } from '../lib/audit';
import { httpError } from '../lib/http';
import { generateUniqueInvitationCode } from './studentAssignmentService';

const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
const randomToken = () => crypto.randomBytes(32).toString('hex');

const publicUser = (u: any) => ({
  id: u.id,
  email: u.email,
  firstName: u.firstName,
  middleName: u.middleName,
  lastName: u.lastName,
  fullName: [u.firstName, u.middleName, u.lastName].filter(Boolean).join(' '),
  role: u.role,
  studentFacultyId: u.studentFacultyId,
  cohort: u.cohort,
  emailVerifiedAt: u.emailVerifiedAt,
  avatarSeed: u.avatarSeed ?? u.email,
  avatarUrl: u.avatarUrl ?? null,
  invitationCode: u.invitationCode ?? null,
  age: u.age ?? null,
  birthday: u.birthday ? new Date(u.birthday).toISOString().slice(0, 10) : null,
  contactNumber: u.contactNumber ?? null,
});

export async function register(input: {
  firstName: string; middleName?: string; lastName: string; email: string;
  studentFacultyId: string; role: 'STUDENT' | 'CLINICAL_INSTRUCTOR'; password: string; cohort?: string;
}, ctx: { ip?: string | null; userAgent?: string | null }) {
  const domain = input.email.split('@')[1]?.toLowerCase();
  if (!domain || !env.allowedEmailDomains.includes(domain)) {
    throw httpError(400, `Use your institutional email (${env.allowedEmailDomains.join(', ')})`);
  }
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw httpError(409, 'An account with this email already exists');

  const invitationCode =
    input.role === 'CLINICAL_INSTRUCTOR' ? await generateUniqueInvitationCode() : null;
  const user = await prisma.user.create({
    data: {
      firstName: input.firstName, middleName: input.middleName || null, lastName: input.lastName,
      email: input.email, role: input.role, studentFacultyId: input.studentFacultyId,
      cohort: input.cohort || null, invitationCode, passwordHash: await hashPassword(input.password),
    },
  });

  const raw = randomToken();
  await prisma.emailVerificationToken.create({
    data: { tokenHash: sha256(raw), userId: user.id, expiresAt: new Date(Date.now() + 24 * 3600 * 1000) },
  });
  const link = `${env.appOrigin}/verify-email?token=${raw}`;
  await sendMail(user.email, 'Verify your APEX account',
    `<p>Hello ${user.firstName},</p><p>Welcome to APEX — Standardized Physical Therapy Examination &amp; Documentation.</p><p><a href="${link}">Click here to verify your email</a> (expires in 24 hours).</p><p>San Pedro College — Physical Therapy Department</p>`,
    `Verify your email: ${link}`);

  await audit({ userId: user.id, action: 'AUTH_REGISTER', entity: 'User', entityId: user.id, after: { email: user.email, role: user.role }, ip: ctx.ip, userAgent: ctx.userAgent });
  const tokens = await issueTokens(user, false);
  return { user: publicUser(user), ...tokens };
}

export async function login(input: { email: string; password: string; rememberMe?: boolean },
  ctx: { ip?: string | null; userAgent?: string | null }) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || user.deletedAt) throw httpError(401, 'Invalid email or password');
  const ok = await verifyPassword(input.password, user.passwordHash);
  if (!ok) throw httpError(401, 'Invalid email or password');

  const tokens = await issueTokens(user, !!input.rememberMe);
  await audit({ userId: user.id, action: 'AUTH_LOGIN', entity: 'User', entityId: user.id, ip: ctx.ip, userAgent: ctx.userAgent });
  return { user: publicUser(user), ...tokens };
}

async function issueTokens(user: { id: string; role: string; email: string }, longLived: boolean) {
  const days = longLived ? 30 : 7;
  const record = await prisma.refreshToken.create({
    data: { tokenHash: sha256(randomToken()), userId: user.id, expiresAt: new Date(Date.now() + days * 24 * 3600 * 1000) },
  });
  const refreshToken = signRefreshToken({ sub: user.id, tid: record.id }, days);
  await prisma.refreshToken.update({ where: { id: record.id }, data: { tokenHash: sha256(refreshToken) } });
  const accessToken = signAccessToken({ sub: user.id, role: user.role, email: user.email });
  return { accessToken, refreshToken };
}

export async function refresh(rawToken: string | undefined, ctx: { ip?: string | null; userAgent?: string | null }) {
  if (!rawToken) throw httpError(401, 'Refresh token required');
  let payload;
  try { payload = verifyRefreshToken(rawToken); } catch { throw httpError(401, 'Session expired — please sign in again'); }
  const record = await prisma.refreshToken.findUnique({ where: { id: payload.tid }, include: { user: true } });
  if (!record || record.tokenHash !== sha256(rawToken)) throw httpError(401, 'Session expired — please sign in again');
  if (record.revokedAt || record.expiresAt < new Date()) throw httpError(401, 'Session expired — please sign in again');
  if (record.user.deletedAt) throw httpError(401, 'Account disabled');

  // Atomic one-time rotation: simultaneous replays cannot both mint successors.
  const revoked = await prisma.refreshToken.updateMany({ where: { id: record.id, revokedAt: null, expiresAt: { gt: new Date() }, tokenHash: sha256(rawToken) }, data: { revokedAt: new Date() } });
  if (revoked.count !== 1) throw httpError(401, 'Session expired — please sign in again');
  const tokens = await issueTokens(record.user, true);
  return { user: publicUser(record.user), ...tokens };
}

export async function logout(rawToken: string | undefined, ctx: { ip?: string | null; userAgent?: string | null }) {
  if (!rawToken) return { ok: true };
  try {
    const payload = verifyRefreshToken(rawToken);
    await prisma.refreshToken.updateMany({ where: { id: payload.tid, revokedAt: null }, data: { revokedAt: new Date() } });
    await audit({ userId: payload.sub, action: 'AUTH_LOGOUT', entity: 'User', entityId: payload.sub, ip: ctx.ip, userAgent: ctx.userAgent });
  } catch { /* already invalid — treat as logged out */ }
  return { ok: true };
}

export async function me(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      mentor: { select: { id: true, firstName: true, lastName: true, email: true } },
      _count: { select: { students: true } },
    },
  });
  if (!user || user.deletedAt) throw httpError(401, 'Account not found');
  return {
    ...publicUser(user),
    clinicalInstructor: (user as any).mentor ?? null,
    studentCount: (user as any)._count?.students ?? 0,
  };
}

export async function forgotPassword(email: string, ctx: { ip?: string | null }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (user && !user.deletedAt) {
    const raw = randomToken();
    await prisma.passwordResetToken.create({
      data: { tokenHash: sha256(raw), userId: user.id, expiresAt: new Date(Date.now() + 30 * 60 * 1000) },
    });
    const link = `${env.appOrigin}/reset-password?token=${raw}`;
    await sendMail(user.email, 'Reset your APEX password',
      `<p>Hello ${user.firstName},</p><p><a href="${link}">Reset your password</a> (expires in 30 minutes). If you did not request this, ignore this email.</p>`,
      `Reset your password: ${link}`);
    await audit({ userId: user.id, action: 'AUTH_PASSWORD_FORGOT', entity: 'User', entityId: user.id, ip: ctx.ip });
  }
  return { ok: true, message: 'If an account exists for that email, a reset link has been sent.' };
}

export async function resetPassword(token: string, newPassword: string) {
  const hash = sha256(token);
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hash } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw httpError(400, 'This reset link is invalid or has expired');
  }
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash: await hashPassword(newPassword) } }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.refreshToken.updateMany({ where: { userId: record.userId, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
  await audit({ userId: record.userId, action: 'AUTH_PASSWORD_RESET', entity: 'User', entityId: record.userId });
  return { ok: true };
}

export async function verifyEmail(token: string) {
  const hash = sha256(token);
  const record = await prisma.emailVerificationToken.findUnique({ where: { tokenHash: hash } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw httpError(400, 'This verification link is invalid or has expired');
  }
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } }),
    prisma.emailVerificationToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
  ]);
  return { ok: true };
}

export async function updateProfile(userId: string, input: {
  fullName: string;
  studentFacultyId?: string | null;
  age?: number | '' | null;
  birthday?: string | null;
  contactNumber?: string | null;
  email: string;
  avatarUrl?: string | null;
}) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.deletedAt) throw httpError(404, 'Account not found');

  if (input.email !== user.email) {
    const taken = await prisma.user.findUnique({ where: { email: input.email } });
    if (taken && taken.id !== userId) {
      throw httpError(409, 'An account with this email already exists');
    }
  }

  const parts = input.fullName.trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] ?? user.firstName;
  const lastName = parts.length > 1 ? parts[parts.length - 1] : '';
  const middleName = parts.length > 2 ? parts.slice(1, -1).join(' ') : null;

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      firstName,
      middleName,
      lastName,
      email: input.email,
      studentFacultyId: input.studentFacultyId ?? null,
      age: input.age === '' || input.age === undefined ? null : input.age,
      birthday: input.birthday ? new Date(`${input.birthday}T12:00:00`) : null,
      contactNumber: input.contactNumber ?? null,
      avatarUrl: input.avatarUrl ?? null,
    },
  });

  await audit({ userId, action: 'AUTH_PROFILE_UPDATE', entity: 'User', entityId: userId, after: { email: updated.email } });
  return publicUser(updated);
}
