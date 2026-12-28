// Server-side only (Vercel api/* functions). Never import from frontend code.
// Real auth: PBKDF2 password hashing + HMAC-signed, HttpOnly session cookie.
// Role/disabled/token-version are re-checked against the DB on every
// protected request, so demotion, disabling, or logout takes effect at once
// even though the cookie itself is stateless.
import sql from './db';

export type Role = 'free' | 'premium' | 'admin';

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  type: Role;
  /** Login is allowed unverified (flagged in UI); admin/existing never locked out. */
  emailVerified: boolean;
}

const COOKIE_NAME = 'cs_session';
const SESSION_DAYS = 7;
const PBKDF2_ITERATIONS = 210_000;

export function authConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL &&
      process.env.AUTH_SECRET &&
      process.env.AUTH_SECRET.length >= 32,
  );
}

// Auth must never be gated by the optional Brevo/email migration:
// if its columns have not been added yet, add them idempotently
// (once per instance) instead of failing every sign-in.
let authColumnsReady: Promise<void> | null = null;
export function ensureAuthColumns(): Promise<void> {
  authColumnsReady ??= (async () => {
    try {
      // Live users drifted: full_name (not name), no token_version/
      // lockout/disabled/bootstrap_admin. Add + backfill idempotently.
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS name VARCHAR(100)`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name VARCHAR(100)`;
      await sql`UPDATE users SET name = full_name WHERE name IS NULL AND full_name IS NOT NULL`;
      await sql`UPDATE users SET full_name = name WHERE full_name IS NULL AND name IS NOT NULL`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS bootstrap_admin BOOLEAN NOT NULL DEFAULT FALSE`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS disabled BOOLEAN NOT NULL DEFAULT FALSE`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INT NOT NULL DEFAULT 0`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_logins INT NOT NULL DEFAULT 0`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_sent_at TIMESTAMPTZ`;
      await sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS registration_reminder_opt_in BOOLEAN NOT NULL DEFAULT FALSE`;
      await sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS registration_reminder_opted_at TIMESTAMPTZ`;
      await sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS phone VARCHAR(32)`;
      await sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS social_profiles TEXT`;
      await sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS talent_pool_opt_in BOOLEAN NOT NULL DEFAULT FALSE`;
      await sql`ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS talent_pool_opted_at TIMESTAMPTZ`;
      await sql`CREATE TABLE IF NOT EXISTS auth_tokens (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, purpose VARCHAR(20) NOT NULL CHECK (purpose IN ('verify_email','password_reset')), token_hash VARCHAR(64) NOT NULL UNIQUE, expires_at TIMESTAMPTZ NOT NULL, used_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    } catch (e) {
      console.error('ensureAuthColumns failed (continuing):', e);
      authColumnsReady = null;
    }
  })();
  return authColumnsReady;
}

export function bootstrapConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_BOOTSTRAP_CODE &&
      process.env.ADMIN_BOOTSTRAP_CODE.length >= 12,
  );
}

// ---------- encoding helpers ----------
const enc = new TextEncoder();
const dec = new TextDecoder();

function b64url(bytes: Uint8Array): string {
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  return timingSafeEqual(enc.encode(a), enc.encode(b));
}

// ---------- password hashing (PBKDF2-SHA256, WebCrypto / edge-safe) ----------
async function derive(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
    key,
    256,
  );
  return new Uint8Array(bits);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${b64url(salt)}$${b64url(hash)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  try {
    const [scheme, iter, salt, hash] = stored.split('$');
    if (scheme !== 'pbkdf2') return false;
    const iterations = Number(iter);
    if (!Number.isInteger(iterations) || iterations < 100_000 || iterations > 1_000_000) return false;
    const derived = await derive(password, b64urlDecode(salt), iterations);
    return timingSafeEqual(derived, b64urlDecode(hash));
  } catch {
    return false;
  }
}

// Pre-computed-shaped dummy so unknown-email logins take similar time.
export const DUMMY_HASH =
  'pbkdf2$210000$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

// ---------- session cookie ----------
async function hmac(data: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(process.env.AUTH_SECRET as string),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

export async function sessionCookie(user: SessionUser, tokenVersion: number): Promise<string> {
  const payload = b64url(
    enc.encode(
      JSON.stringify({
        sub: user.id,
        tv: tokenVersion,
        exp: Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400,
      }),
    ),
  );
  const sig = b64url(await hmac(`v1.${payload}`));
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=v1.${payload}.${sig}; HttpOnly${secure}; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}`;
}

export function clearedCookie(): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE_NAME}=; HttpOnly${secure}; SameSite=Lax; Path=/; Max-Age=0`;
}

function readCookie(request: Request): string | null {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === COOKIE_NAME) return rest.join('=');
  }
  return null;
}

/**
 * Resolve the signed-in user from the cookie, re-checking the DB for the
 * current role, disabled flag, and token version. Returns null if not
 * signed in / invalid / revoked. Throws only on infrastructure errors.
 */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // non-browser clients; cookie still required
  try { return new URL(origin).host === new URL(request.url).host; }
  catch { return false; }
}

export async function requireUser(
  request: Request,
  roles?: Role[],
): Promise<SessionUser | null> {
  if (!authConfigured()) return null;
  // CSRF defence-in-depth beyond SameSite=Lax: reject cross-origin mutations.
  if (!['GET','HEAD','OPTIONS'].includes(request.method) && !sameOrigin(request)) return null;
  const token = readCookie(request);
  if (!token) return null;
  const [version, payload, sig] = token.split('.');
  if (version !== 'v1' || !payload || !sig) return null;
  const expected = await hmac(`v1.${payload}`);
  let given: Uint8Array;
  try {
    given = b64urlDecode(sig);
  } catch {
    return null;
  }
  if (!timingSafeEqual(expected, given)) return null;
  let claims: { sub: string; tv: number; exp: number };
  try {
    claims = JSON.parse(dec.decode(b64urlDecode(payload)));
  } catch {
    return null;
  }
  if (!claims.sub || claims.exp < Math.floor(Date.now() / 1000)) return null;

  await ensureAuthColumns();
  const rows = await sql`
    SELECT id, email, name, role, disabled, token_version, email_verified_at
    FROM users WHERE id = ${claims.sub} LIMIT 1`;
  if (!rows.length) return null;
  const row = rows[0];
  if (row.disabled || row.token_version !== claims.tv) return null;
  if (roles && !roles.includes(row.role)) return null;
  return { id: row.id, email: row.email, name: row.name, type: row.role, emailVerified: Boolean(row.email_verified_at) };
}

export function unauthorized(message = 'Sign in required') {
  return Response.json({ error: message }, { status: 401 });
}

export function authNotConfigured() {
  return Response.json(
    {
      error:
        'Authentication is not configured yet. Set DATABASE_URL and AUTH_SECRET (32+ characters) in Vercel, run schema.sql, then register the admin account first.',
    },
    { status: 503 },
  );
}

// ---------- input validation ----------
export function validEmail(email: unknown): email is string {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && email.length <= 254;
}

export function validPassword(password: unknown): password is string {
  return typeof password === 'string' && password.length >= 10 && password.length <= 200;
}

export function validName(name: unknown): name is string {
  return typeof name === 'string' && name.trim().length >= 2 && name.trim().length <= 100;
}
