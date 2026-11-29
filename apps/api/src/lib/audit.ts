import { prisma } from '../prisma';
interface AuditInput {
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
  ip?: string | null;
  userAgent?: string | null;
}
// Audit logging must never break the request path — log and continue on failure.
export async function audit({ userId, action, entity, entityId, before, after, ip, userAgent }: AuditInput) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId ?? null, action, entity, entityId: entityId ?? null,
        before: before === undefined ? undefined : (before as object),
        after: after === undefined ? undefined : (after as object),
        ip: ip ?? null, userAgent: userAgent ?? null,
      },
    });
  } catch (err) {
    console.error('[audit] failed', err);
  }
}
