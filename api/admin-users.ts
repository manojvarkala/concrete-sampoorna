// Vercel serverless function: /api/admin-users (admin only)
// List users and grant/revoke roles. This is the ONLY way an account becomes
// premium or admin — registration always creates a free account.
import sql from '../lib/db';
import { authConfigured, authNotConfigured, ensureAuthColumns, requireUser, unauthorized, Role } from '../lib/auth';
import { auditLog } from '../lib/audit';

export const config = { runtime: 'edge' };

export async function GET(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const admin = await requireUser(request, ['admin']);
  if (!admin) return unauthorized('Admin sign-in required');
  await ensureAuthColumns();
  const users = await sql`
    SELECT id, email, name, role, disabled, created_at
    FROM users ORDER BY created_at ASC LIMIT 500`;
  // Candidate contact data is the prime target (Reflections lesson):
  // every admin listing of it leaves an audit trail (count only).
  await auditLog(admin.id, 'admin_user_list', 'user', null,
    { returned: users.length });
  return Response.json({ users });
}

export async function POST(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const admin = await requireUser(request, ['admin']);
  if (!admin) return unauthorized('Admin sign-in required');

  let body: any;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  const { userId, role, disabled } = body || {};
  if (!userId || typeof userId !== 'string')
    return Response.json({ error: 'userId is required' }, { status: 400 });
  if (role !== undefined && !(['free', 'premium', 'admin'] as Role[]).includes(role))
    return Response.json({ error: 'Invalid role' }, { status: 400 });
  if (disabled !== undefined && typeof disabled !== 'boolean')
    return Response.json({ error: 'Invalid disabled flag' }, { status: 400 });
  // An admin cannot demote or disable themselves (lockout protection).
  if (userId === admin.id && (role !== undefined && role !== 'admin' || disabled === true))
    return Response.json({ error: 'You cannot demote or disable your own admin account.' }, { status: 400 });

  const before = await sql`
    SELECT id, role, disabled FROM users WHERE id = ${userId} LIMIT 1`;
  if (!before.length) return Response.json({ error: 'User not found' }, { status: 404 });
  const rows = await sql`
    UPDATE users SET
      role = COALESCE(${role ?? null}, role),
      disabled = COALESCE(${disabled ?? null}, disabled),
      token_version = token_version + 1
    WHERE id = ${userId}
    RETURNING id, email, name, role, disabled, created_at`;
  if (!rows.length) return Response.json({ error: 'User not found' }, { status: 404 });
  await auditLog(admin.id, 'admin_user_update', 'user', userId, {
    roleFrom: before[0].role, roleTo: rows[0].role,
    disabledFrom: before[0].disabled, disabledTo: rows[0].disabled,
  });
  return Response.json({ user: rows[0] });
}
