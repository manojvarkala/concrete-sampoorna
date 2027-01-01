// POST {email, consent:true} -> record subscriber + PDF.
// Subscriber record in DB is the gate (Manoj: subscribers only); Brevo sync
// is best-effort so a Brevo attribute/list/key-scope issue cannot block a
// consented subscriber. PDF in assets/ (non-public), bundled via vercel.json.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sql from '../lib/db.js';
import { rateLimit, rateLimitIp, tooManyRequests } from '../lib/rateLimit.js';

export const config = { runtime: 'nodejs' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function recordSubscriber(email: string): Promise<boolean> {
  try {
    await sql`CREATE TABLE IF NOT EXISTS book_subscribers (
      email VARCHAR(254) PRIMARY KEY,
      source VARCHAR(80) NOT NULL DEFAULT 'concrete-book-2026',
      consent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      download_count INT NOT NULL DEFAULT 0,
      last_download_at TIMESTAMPTZ,
      brevo_synced_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    await sql`INSERT INTO book_subscribers (email, download_count, last_download_at)
      VALUES (${email}, 1, NOW())
      ON CONFLICT (email) DO UPDATE SET
        download_count = book_subscribers.download_count + 1,
        last_download_at = NOW(), updated_at = NOW()`;
    return true;
  } catch (e) { console.error('book subscriber DB record failed:', e); return false; }
}

async function syncBrevo(email: string): Promise<boolean> {
  const key = process.env.BREVO_API_KEY;
  if (!key) { console.error('Brevo sync skipped: BREVO_API_KEY unset'); return false; }
  const listId = Number(process.env.BREVO_CONCRETE_LIST_ID || 0);
  const bodies: Record<string, unknown>[] = [{ email, updateEnabled: true }];
  if (listId > 0) bodies.unshift({ email, updateEnabled: true, listIds: [listId] });
  for (const body of bodies) {
    try {
      const res = await fetch('https://api.brevo.com/v3/contacts', {
        method: 'POST',
        headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok || res.status === 204) {
        try { await sql`UPDATE book_subscribers SET brevo_synced_at=NOW() WHERE email=${email}`; } catch {}
        return true;
      }
      const detail = await res.text().catch(() => '');
      console.error(`Brevo contact sync failed status=${res.status} body=${detail.slice(0, 300)}`);
      if (res.status === 401 || res.status === 403) break; // key scope, retrying won't help
    } catch (e) { console.error('Brevo contact sync error:', e); }
  }
  return false;
}

export async function POST(request: Request) {
  let body: any;
  try { body = await request.json(); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400 }); }
  const email = String(body?.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254)
    return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  if (body?.consent !== true)
    return Response.json({ error: 'Please tick the consent box to subscribe and download.' }, { status: 400 });
  const byIp = await rateLimitIp(request, 'book_download', 10, 3600);
  if (!byIp.allowed) return tooManyRequests(byIp.retryAfterSeconds);
  const byEmail = await rateLimit('book_download', `email:${email}`, 5, 3600);
  if (!byEmail.allowed) return tooManyRequests(byEmail.retryAfterSeconds);
  const recorded = await recordSubscriber(email);
  const synced = await syncBrevo(email);
  if (!recorded && !synced)
    return Response.json({ error: 'Subscription could not be completed. Please try again shortly.' }, { status: 502 });
  try {
    const pdf = await readFile(path.join(process.cwd(), 'assets', 'concrete-in-the-gulf.pdf'));
    return new Response(new Uint8Array(pdf), { headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Concrete-in-the-Gulf-2026.pdf"',
      'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    }});
  } catch (e) {
    console.error('book pdf read failed:', e);
    return Response.json({ error: 'Download unavailable. Please try again shortly.' }, { status: 500 });
  }
}
export async function GET() {
  return Response.json({ error: 'Subscribe with your email at /book/ to download.' }, { status: 405 });
}
