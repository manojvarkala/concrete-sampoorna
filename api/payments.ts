// MODULE: payments (PLACEHOLDER) — /api/payments
// GET: plans + own entitlements + whether a provider is configured.
// POST {action:'checkout', planCode}: 501 until a provider is wired
// (lib/payments/provider.ts) and the plan is priced + active.
// POST {action:'webhook'}: 501 placeholder; real webhook handling must
// verify signatures and be idempotent via webhook_events.
// Premium today remains admin-granted (users.role) — unchanged.
import sql from '../lib/db';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';
import { activePaymentProvider, paymentsConfigured } from '../lib/payments/provider';

export const config = { runtime: 'edge' };

const NOT_CONFIGURED = {
  error: 'Online payment is not enabled yet. Premium access is currently granted by the admin.',
  configured: false,
};

export async function GET(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const user = await requireUser(request);
  if (!user) return unauthorized();
  try {
    const plans = await sql`
      SELECT id, code, name, description, amount_minor, currency,
             billing_period, grants_role, is_active
      FROM plans ORDER BY amount_minor NULLS LAST, code`;
    const entitlements = await sql`
      SELECT id, user_id, code, source, starts_at, expires_at, revoked_at
      FROM entitlements WHERE user_id = ${user.id}
      ORDER BY created_at DESC LIMIT 50`;
    return Response.json({
      configured: paymentsConfigured(),
      provider: activePaymentProvider()?.id ?? null,
      plans: plans.map((p: any) => ({
        id: p.id, code: p.code, name: p.name, description: p.description,
        amountMinor: p.amount_minor, currency: p.currency,
        billingPeriod: p.billing_period, grantsRole: p.grants_role,
        isActive: p.is_active,
      })),
      entitlements: entitlements.map((e: any) => ({
        id: e.id, userId: e.user_id, code: e.code, source: e.source,
        startsAt: e.starts_at, expiresAt: e.expires_at, revokedAt: e.revoked_at,
      })),
    });
  } catch (error) {
    console.error('payments status failed:', error);
    return Response.json({ error: 'Payments unavailable — run the updated schema.sql' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  let body: any;
  try { body = await request.json(); } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  if (body?.action === 'webhook') {
    // Placeholder: no provider -> nothing to verify or process.
    return Response.json(NOT_CONFIGURED, { status: 501 });
  }
  if (!authConfigured()) return authNotConfigured();
  const user = await requireUser(request);
  if (!user) return unauthorized();
  if (body?.action === 'checkout') {
    if (!paymentsConfigured())
      return Response.json(NOT_CONFIGURED, { status: 501 });
    // Provider implementation lands here: create pending order ->
    // provider.createCheckout() -> return checkoutUrl. See ARCHITECTURE.md.
    return Response.json(NOT_CONFIGURED, { status: 501 });
  }
  return Response.json({ error: 'Unknown action' }, { status: 400 });
}
