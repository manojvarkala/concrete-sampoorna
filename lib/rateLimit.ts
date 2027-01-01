// Server-side only. Fixed-window rate limiting backed by Postgres
// (rate_limit_buckets) so limits hold across serverless instances.
// Keys are SHA-256 hashes — raw IPs / emails are never stored.
// Fail-open on infrastructure error (e.g. migration not run yet) with a
// log line, so a missing table cannot lock every candidate out; the
// migration doc makes running the SQL a pre-deploy step.
import sql from './db.js';

export function clientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

async function bucketKey(action: string, identifier: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256', new TextEncoder().encode(`${action}:${identifier}`));
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0')).join('');
}

export interface RateLimitResult { allowed: boolean; retryAfterSeconds: number }

/**
 * Count one hit for (action, identifier) in the current fixed window.
 * Returns allowed=false once `limit` hits are reached in the window.
 */
export async function rateLimit(
  action: string, identifier: string, limit: number, windowSeconds: number,
): Promise<RateLimitResult> {
  try {
    const key = await bucketKey(action, identifier);
    const rows = await sql`
      INSERT INTO rate_limit_buckets (bucket_key, window_start, hit_count)
      VALUES (${key},
              to_timestamp(floor(extract(epoch FROM NOW()) / ${windowSeconds}::double precision) * ${windowSeconds}::double precision),
              1)
      ON CONFLICT (bucket_key, window_start)
      DO UPDATE SET hit_count = rate_limit_buckets.hit_count + 1
      RETURNING hit_count,
        GREATEST(1, CEIL(extract(epoch FROM
          (window_start + (${windowSeconds}::int * INTERVAL '1 second')) - NOW())))::int
          AS retry_after`;
    const count = Number(rows[0]?.hit_count ?? 1);
    return {
      allowed: count <= limit,
      retryAfterSeconds: Number(rows[0]?.retry_after ?? windowSeconds),
    };
  } catch (error) {
    console.error(`rateLimit(${action}) unavailable, failing open:`, error);
    return { allowed: true, retryAfterSeconds: 0 };
  }
}

/** Convenience: per-IP limit for an action. */
export function rateLimitIp(
  request: Request, action: string, limit: number, windowSeconds: number,
): Promise<RateLimitResult> {
  return rateLimit(action, `ip:${clientIp(request)}`, limit, windowSeconds);
}

export function tooManyRequests(retryAfterSeconds: number, message?: string) {
  return Response.json(
    { error: message || 'Too many attempts. Please wait and try again.' },
    { status: 429, headers: { 'Retry-After': String(Math.max(1, retryAfterSeconds)) } },
  );
}
