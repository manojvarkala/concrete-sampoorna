// Server-side only. Single-use, expiring auth tokens (email
// verification 24h, password reset 1h). Only the SHA-256 hash is
// stored; the raw token exists solely in the emailed link.
import sql from './db';

export type TokenPurpose = 'verify_email' | 'password_reset';

function b64url(bytes: Uint8Array): string {
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function hashToken(raw: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Create a token, invalidating any previous unused ones for the purpose. */
export async function createToken(userId: string, purpose: TokenPurpose): Promise<string> {
  const raw = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const hours = purpose === 'verify_email' ? 24 : 1;
  await sql`UPDATE auth_tokens SET used_at = NOW()
            WHERE user_id = ${userId} AND purpose = ${purpose} AND used_at IS NULL`;
  await sql`INSERT INTO auth_tokens (user_id, purpose, token_hash, expires_at)
            VALUES (${userId}, ${purpose}, ${await hashToken(raw)},
                    NOW() + (${hours}::int * INTERVAL '1 hour'))`;
  return raw;
}

/** Consume a token atomically; returns user_id or null. Single-use. */
export async function consumeToken(raw: unknown, purpose: TokenPurpose): Promise<string | null> {
  if (typeof raw !== 'string' || raw.length < 20 || raw.length > 200) return null;
  const rows = await sql`
    UPDATE auth_tokens SET used_at = NOW()
    WHERE token_hash = ${await hashToken(raw)} AND purpose = ${purpose}
      AND used_at IS NULL AND expires_at > NOW()
    RETURNING user_id`;
  return rows.length ? rows[0].user_id : null;
}
