// Vercel serverless function: /api/auth
// Admin-first registration:
//   1. While no admin exists, public registration is CLOSED. The only way in
//      is action=bootstrap with the ADMIN_BOOTSTRAP_CODE env secret — this
//      creates the first (admin) account. Set the code in Vercel, register,
//      then remove/rotate the env var.
//   2. Once an admin exists, anyone may register — always as role=free.
//      Premium/admin are granted only by an admin (see /api/admin-users).
// Login: email + password, generic errors, lockout after repeated failures.
import sql from '../lib/db';
import {
  authConfigured,
  authNotConfigured,
  bootstrapConfigured,
  ensureAuthColumns,
  clearedCookie,
  DUMMY_HASH,
  hashPassword,
  requireUser,
  sessionCookie,
  timingSafeStringEqual,
  validEmail,
  validName,
  validPassword,
  verifyPassword,
  sameOrigin,
  SessionUser,
} from '../lib/auth';
import { rateLimit, rateLimitIp, tooManyRequests } from '../lib/rateLimit';
import { sendMail, mailConfigured } from '../lib/mail';
import { createToken, consumeToken } from '../lib/tokens';

export const config = { runtime: 'edge' };

const MAX_FAILED_LOGINS = 8;
const LOCK_MINUTES = 15;

async function hasAdmin(): Promise<boolean> {
  const rows = await sql`SELECT 1 FROM users WHERE role = 'admin' LIMIT 1`;
  return rows.length > 0;
}

function publicUser(row: any): SessionUser {
  return { id: row.id, email: row.email, name: row.name, type: row.role,
           emailVerified: Boolean(row.email_verified_at) };
}

function baseUrl(request: Request): string {
  return (process.env.APP_BASE_URL || new URL(request.url).origin).replace(/\/$/, '');
}

async function sendVerification(request: Request, row: any): Promise<boolean> {
  // Brevo is optional: auth/registration must work with mail unset.
  if (!mailConfigured()) return false;
  const token = await createToken(row.id, 'verify_email');
  const sent = await sendMail({
    to: row.email, toName: row.name,
    subject: 'Verify your Concrete Sampoorna email',
    heading: 'Verify your email',
    body: `Hello ${row.name}, please confirm this email address for your Concrete Sampoorna account. The link expires in 24 hours.`,
    ctaLabel: 'Verify email',
    ctaUrl: `${baseUrl(request)}/#/verify-email?token=${token}`,
    footer: 'If you did not create this account, you can ignore this email.',
  });
  if (sent) await sql`UPDATE users SET verification_sent_at = NOW() WHERE id = ${row.id}`;
  return sent;
}

async function signedInResponse(row: any, status = 200) {
  const user = publicUser(row);
  return Response.json(
    { user },
    { status, headers: { 'Set-Cookie': await sessionCookie(user, row.token_version ?? 0) } },
  );
}

export async function GET(request: Request) {
  const action = new URL(request.url).searchParams.get('action') || 'status';
  if (!authConfigured()) {
    return Response.json({ configured: false, hasAdmin: false, user: null });
  }
  try {
    await ensureAuthColumns();
    if (action === 'me') {
      const user = await requireUser(request);
      return Response.json({ configured: true, hasAdmin: await hasAdmin(), user });
    }
    return Response.json({ configured: true, hasAdmin: await hasAdmin(), user: null });
  } catch (error) {
    console.error('auth status failed:', error);
    return Response.json({ configured: true, hasAdmin: true, user: null, error: 'Database unavailable — run schema.sql' });
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: 'Invalid origin' }, { status: 403 });
  if (!authConfigured()) return authNotConfigured();
  await ensureAuthColumns();
  let body: any;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  const { action } = body || {};

  try {
    if (action === 'logout') {
      const user = await requireUser(request);
      if (user) {
        // Revoke every outstanding cookie for this account.
        await sql`UPDATE users SET token_version = token_version + 1 WHERE id = ${user.id}`;
      }
      return Response.json(
        { ok: true },
        { headers: { 'Set-Cookie': clearedCookie() } },
      );
    }

    if (action === 'bootstrap' || action === 'register') {
      const ipLimit = action === 'bootstrap' ? 5 : 5;
      const rlIp = await rateLimitIp(request, `auth_${action}`, ipLimit, 3600);
      if (!rlIp.allowed) return tooManyRequests(rlIp.retryAfterSeconds);
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const { name, password } = body;
      if (!validName(name)) return Response.json({ error: 'Enter your full name' }, { status: 400 });
      if (!validEmail(email)) return Response.json({ error: 'Enter a valid email address' }, { status: 400 });
      if (!validPassword(password))
        return Response.json({ error: 'Password must be at least 10 characters' }, { status: 400 });
      const rlEmail = await rateLimit(`auth_${action}`, `email:${email}`, 3, 3600);
      if (!rlEmail.allowed) return tooManyRequests(rlEmail.retryAfterSeconds);

      const adminExists = await hasAdmin();

      if (action === 'bootstrap') {
        if (adminExists)
          return Response.json({ error: 'Admin account already exists. Sign in instead.' }, { status: 409 });
        if (!bootstrapConfigured())
          return Response.json(
            { error: 'Set ADMIN_BOOTSTRAP_CODE (12+ characters) in Vercel env vars, redeploy, then create the admin account.' },
            { status: 503 },
          );
        if (typeof body.setupCode !== 'string' || !timingSafeStringEqual(body.setupCode, process.env.ADMIN_BOOTSTRAP_CODE as string))
          return Response.json({ error: 'Incorrect setup code' }, { status: 403 });
      } else if (!adminExists) {
        // Admin registers first; user registration opens only after that.
        return Response.json(
          { error: 'Registration is not open yet — the admin account must be created first.' },
          { status: 409 },
        );
      }

      // Optional registration profile fields (never required to register):
      // mobile, LinkedIn, other social profiles, separate talent-pool opt-in.
      const optText = (v: unknown, max: number) =>
        typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim() : null;
      const profileInput = {
        phone: optText(body.phone, 32),
        linkedinUrl: optText(body.linkedinUrl, 500),
        socialProfiles: optText(body.socialProfiles, 1000),
        talentPoolOptIn: body.talentPoolOptIn === true,
        reminderOptIn: body.reminderOptIn === true,
      };
      const passwordHash = await hashPassword(password);
      const isBootstrap = action === 'bootstrap';
      try {
        // Atomic: user + profile row in ONE statement (data-modifying
        // CTE), so a profile failure can never leave an orphan account
        // that cannot re-register. The bootstrap admin gets a profile
        // row too (empty fields), like every other account.
        const rows = await sql`
          WITH new_user AS (
            INSERT INTO users (email, name, full_name, password_hash, role, bootstrap_admin, email_verified_at)
            VALUES (${email}, ${name.trim()}, ${name.trim()}, ${passwordHash}, ${isBootstrap ? 'admin' : 'free'}, ${isBootstrap},
                    ${isBootstrap ? new Date().toISOString() : null}::timestamptz)
            RETURNING id, email, name, role, token_version, email_verified_at
          ), new_profile AS (
            INSERT INTO user_profiles
              (user_id, phone, linkedin_url, social_profiles,
               talent_pool_opt_in, talent_pool_opted_at,
               registration_reminder_opt_in, registration_reminder_opted_at)
            SELECT id, ${isBootstrap ? null : profileInput.phone}::text,
              ${isBootstrap ? null : profileInput.linkedinUrl}::text,
              ${isBootstrap ? null : profileInput.socialProfiles}::text,
              ${!isBootstrap && profileInput.talentPoolOptIn}::boolean,
              ${!isBootstrap && profileInput.talentPoolOptIn ? new Date().toISOString() : null}::timestamptz,
              ${!isBootstrap && profileInput.reminderOptIn}::boolean,
              ${!isBootstrap && profileInput.reminderOptIn ? new Date().toISOString() : null}::timestamptz
            FROM new_user
            ON CONFLICT (user_id) DO NOTHING
            RETURNING user_id
          )
          SELECT u.id, u.email, u.name, u.role, u.token_version, u.email_verified_at
          FROM new_user u LEFT JOIN new_profile p ON p.user_id = u.id`;
        // Verification mail is best-effort: account works unverified
        // (flagged), resend is available. Never block registration on mail.
        let verificationSent = false;
        if (!isBootstrap) {
          try { verificationSent = await sendVerification(request, rows[0]); }
          catch (e) { console.error('verification mail failed:', e); }
        }
        const res = await signedInResponse(rows[0], 201);
        const data = await res.clone().json();
        return Response.json({ ...data, verificationSent },
          { status: 201, headers: { 'Set-Cookie': res.headers.get('Set-Cookie') || '' } });
      } catch (error: any) {
        // Unique email, or the single-bootstrap-admin index (concurrent setup).
        if (String(error?.message || '').includes('duplicate key') || error?.code === '23505')
          return Response.json(
            { error: isBootstrap ? 'Admin account already exists, or this email is registered.' : 'This email is already registered. Sign in instead.' },
            { status: 409 },
          );
        throw error;
      }
    }

    if (action === 'login') {
      const rlIp = await rateLimitIp(request, 'auth_login', 20, 900);
      if (!rlIp.allowed) return tooManyRequests(rlIp.retryAfterSeconds);
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const { password } = body;
      if (!validEmail(email) || typeof password !== 'string' || !password)
        return Response.json({ error: 'Invalid email or password' }, { status: 401 });
      const rlEmail = await rateLimit('auth_login', `email:${email}`, 10, 900);
      if (!rlEmail.allowed) return tooManyRequests(rlEmail.retryAfterSeconds);

      const rows = await sql`
        SELECT id, email, name, role, password_hash, disabled, token_version, email_verified_at,
               failed_logins, locked_until
        FROM users WHERE email = ${email} LIMIT 1`;
      const row = rows[0];

      if (row?.locked_until && new Date(row.locked_until).getTime() > Date.now())
        return Response.json(
          { error: `Too many failed attempts. Try again in ${LOCK_MINUTES} minutes.` },
          { status: 429 },
        );

      const ok = await verifyPassword(password, row?.password_hash || DUMMY_HASH);
      if (!row || !ok || row.disabled) {
        if (row && !row.disabled) {
          // An expired lock resets the counter: one failure after the
          // lock lapses must not instantly re-lock (victim-lockout DoS).
          const lockExpired = row.locked_until &&
            new Date(row.locked_until).getTime() <= Date.now();
          await sql`
            UPDATE users SET
              failed_logins = CASE WHEN ${lockExpired}::boolean THEN 1
                                   ELSE failed_logins + 1 END,
              locked_until = CASE
                WHEN ${lockExpired}::boolean THEN NULL
                WHEN failed_logins + 1 >= ${MAX_FAILED_LOGINS}
                  THEN NOW() + (${LOCK_MINUTES}::int * INTERVAL '1 minute')
                ELSE locked_until END
            WHERE id = ${row.id}`;
        }
        return Response.json({ error: 'Invalid email or password' }, { status: 401 });
      }

      await sql`UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = ${row.id}`;
      return signedInResponse(row);
    }

    if (action === 'verify-email') {
      const rl = await rateLimitIp(request, 'auth_verify', 20, 3600);
      if (!rl.allowed) return tooManyRequests(rl.retryAfterSeconds);
      const userId = await consumeToken(body.token, 'verify_email');
      if (!userId)
        return Response.json({ error: 'This verification link is invalid or has expired. Sign in and resend a new one.' }, { status: 400 });
      await sql`UPDATE users SET email_verified_at = COALESCE(email_verified_at, NOW()) WHERE id = ${userId}`;
      return Response.json({ ok: true });
    }

    if (action === 'resend-verification') {
      const user = await requireUser(request);
      if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
      if (user.emailVerified) return Response.json({ ok: true, alreadyVerified: true });
      const rl = await rateLimit('auth_resend', `user:${user.id}`, 3, 3600);
      if (!rl.allowed) return tooManyRequests(rl.retryAfterSeconds);
      const sent = await sendVerification(request, user);
      return Response.json({ ok: sent, error: sent ? undefined : 'Email could not be sent right now. Please try again later.' },
        { status: sent ? 200 : 503 });
    }

    if (action === 'forgot-password') {
      // Enumeration-safe: identical response whether or not the
      // account exists; rate-limited per IP + email.
      const generic = Response.json({ ok: true, message: 'If an account exists for this email, a password reset link has been sent.' });
      const rlIp = await rateLimitIp(request, 'auth_forgot', 5, 3600);
      if (!rlIp.allowed) return tooManyRequests(rlIp.retryAfterSeconds);
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (!validEmail(email)) return generic;
      const rlEmail = await rateLimit('auth_forgot', `email:${email}`, 3, 3600);
      if (!rlEmail.allowed) return generic;
      const rows = await sql`SELECT id, email, name, disabled FROM users WHERE email = ${email} LIMIT 1`;
      if (rows.length && !rows[0].disabled && mailConfigured()) {
        try {
          const token = await createToken(rows[0].id, 'password_reset');
          await sendMail({
            to: rows[0].email, toName: rows[0].name,
            subject: 'Reset your Concrete Sampoorna password',
            heading: 'Reset your password',
            body: `Hello ${rows[0].name}, use the link below to set a new password. It expires in 1 hour and can be used once.`,
            ctaLabel: 'Reset password',
            ctaUrl: `${baseUrl(request)}/#/reset-password?token=${token}`,
            footer: 'If you did not request this, ignore this email — your password stays unchanged.',
          });
        } catch (e) { console.error('reset mail failed:', e); }
      }
      return generic;
    }

    if (action === 'reset-password') {
      const rl = await rateLimitIp(request, 'auth_reset', 10, 3600);
      if (!rl.allowed) return tooManyRequests(rl.retryAfterSeconds);
      if (!validPassword(body.password))
        return Response.json({ error: 'Password must be at least 10 characters' }, { status: 400 });
      const userId = await consumeToken(body.token, 'password_reset');
      if (!userId)
        return Response.json({ error: 'This reset link is invalid or has expired. Request a new one.' }, { status: 400 });
      // New password + token_version bump revokes every existing session.
      await sql`UPDATE users SET password_hash = ${await hashPassword(body.password)},
                token_version = token_version + 1, failed_logins = 0, locked_until = NULL,
                email_verified_at = COALESCE(email_verified_at, NOW())
                WHERE id = ${userId}`;
      return Response.json({ ok: true });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('auth failed:', error);
    return Response.json({ error: 'Authentication failed. Check database setup (schema.sql).' }, { status: 500 });
  }
}
