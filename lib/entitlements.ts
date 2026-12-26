// Server-side only. Entitlements = what a user may access and why.
// Today premium comes from users.role (admin-granted); once payments go
// live, a paid order writes an entitlement and syncs users.role, so
// existing role checks keep working unchanged.
import sql from './db';
import type { SessionUser } from './auth';

export async function hasEntitlement(userId: string, code: string): Promise<boolean> {
  const rows = await sql`
    SELECT 1 FROM entitlements
    WHERE user_id = ${userId} AND code = ${code}
      AND revoked_at IS NULL AND starts_at <= NOW()
      AND (expires_at IS NULL OR expires_at > NOW())
    LIMIT 1`;
  return rows.length > 0;
}

/** Premium = admin/premium role (today) OR a live 'premium' entitlement. */
export async function isPremium(user: SessionUser): Promise<boolean> {
  if (user.type === 'premium' || user.type === 'admin') return true;
  try {
    return await hasEntitlement(user.id, 'premium');
  } catch {
    return false; // table not migrated yet — role check above already ran
  }
}

export async function grantEntitlement(opts: {
  userId: string;
  code: string;
  source: 'admin' | 'payment' | 'coupon' | 'trial' | 'system';
  orderId?: string;
  expiresAt?: string | null;
}): Promise<void> {
  await sql`
    INSERT INTO entitlements (user_id, code, source, order_id, expires_at)
    VALUES (${opts.userId}, ${opts.code}, ${opts.source},
            ${opts.orderId ?? null}, ${opts.expiresAt ?? null})`;
  if (opts.code === 'premium') {
    // Keep users.role as a synced cache so existing checks stay valid.
    await sql`UPDATE users SET role = 'premium'
              WHERE id = ${opts.userId} AND role = 'free'`;
  }
}
