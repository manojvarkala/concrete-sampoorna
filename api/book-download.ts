// POST {email, consent:true} -> subscribe (Brevo, Concrete only) + PDF.
// PDF lives in assets/ (non-public), bundled via vercel.json includeFiles.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { rateLimit, rateLimitIp, tooManyRequests } from '../lib/rateLimit.js';

export const config = { runtime: 'nodejs' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function subscribe(email: string): Promise<boolean> {
  const key = process.env.BREVO_API_KEY;
  if (!key) return false;
  const listId = Number(process.env.BREVO_CONCRETE_LIST_ID || 0);
  const base: Record<string, unknown> = { email, updateEnabled: true };
  if (listId > 0) base.listIds = [listId]; // Concrete list only, never Reflections
  const attempt = async (body: unknown) => fetch('https://api.brevo.com/v3/contacts', {
    method: 'POST',
    headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  try {
    let res = await attempt({ ...base, attributes: { SOURCE: 'concrete-book-2026' } });
    if (res.status === 400) res = await attempt(base); // SOURCE attribute may not exist yet
    return res.ok || res.status === 204;
  } catch (e) { console.error('Brevo contact error:', e); return false; }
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
  if (!(await subscribe(email)))
    return Response.json({ error: 'Subscription could not be completed. Please try again shortly.' }, { status: 502 });
  try {
    const pdf = await readFile(path.join(process.cwd(), 'assets', 'concrete-in-the-gulf.pdf'));
    return new Response(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="Concrete-in-the-Gulf-2026.pdf"',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (e) {
    console.error('book pdf read failed:', e);
    return Response.json({ error: 'Download unavailable. Please try again shortly.' }, { status: 500 });
  }
}

export async function GET() {
  return Response.json({ error: 'Subscribe with your email at /book/ to download.' }, { status: 405 });
}
