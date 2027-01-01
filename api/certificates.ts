// MODULE: certificates — /api/certificates
// GET: own certificates.  GET ?verify=CS-YYYY-XXXXXXXXXX (legacy 6-char IDs still verify): PUBLIC employer
// lookup (holder/exam/score/status only — no email or profile data).
// POST {resultId}: issue a certificate from an own PASSED result.
// Idempotent per result (unique result_id). The client PDF prints this
// record's verification_id (never a client-derived ID) with a link to
// /#/verify?id=<verification_id>.
import sql from '../lib/db';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';
import { gradeForScore } from '../modules/certificates/types';
import { normalizeStandardsTrack } from '../data/standards';
import { rateLimitIp, tooManyRequests } from '../lib/rateLimit';
import { auditLog } from '../lib/audit';

export const config = { runtime: 'edge' };

function toRecord(row: any) {
  return {
    id: row.id,
    verificationId: row.verification_id,
    userId: row.user_id,
    examId: row.exam_id ?? null,
    resultId: row.result_id ?? null,
    holderName: row.holder_name,
    examTitle: row.exam_title,
    score: Number(row.score),
    grade: row.grade,
    standardsTrack: normalizeStandardsTrack(row.standards_track) ?? 'both',
    status: row.status,
    pdfUrl: row.pdf_url ?? null,
    issuedAt: row.issued_at,
    expiresAt: row.expires_at ?? null,
  };
}

function newVerificationId(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no easily-confused chars
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  const code = [...bytes].map((b) => alphabet[b % alphabet.length]).join('');
  return `CS-${new Date().getFullYear()}-${code}`;
}

export async function GET(request: Request) {
  const verify = new URL(request.url).searchParams.get('verify');
  if (verify) {
    const rl = await rateLimitIp(request, 'certificate_verify', 20, 3600);
    if (!rl.allowed) return tooManyRequests(rl.retryAfterSeconds);
    if (!process.env.DATABASE_URL)
      return Response.json({ error: 'Verification is not available yet' }, { status: 503 });
    try {
      const rows = await sql`
        SELECT verification_id, holder_name, exam_title, score, grade,
               standards_track, status, issued_at, expires_at
        FROM certificates WHERE verification_id = ${verify.trim().toUpperCase()} LIMIT 1`;
      if (!rows.length)
        return Response.json({ error: 'No certificate found with that verification ID' }, { status: 404 });
      const r = rows[0];
      return Response.json({
        certificate: {
          verificationId: r.verification_id, holderName: r.holder_name,
          examTitle: r.exam_title, score: Number(r.score), grade: r.grade,
          status: r.status, issuedAt: r.issued_at, expiresAt: r.expires_at ?? null,
        },
      });
    } catch (error) {
      console.error('certificate verify failed:', error);
      return Response.json({ error: 'Verification unavailable' }, { status: 503 });
    }
  }
  if (!authConfigured()) return authNotConfigured();
  const user = await requireUser(request);
  if (!user) return unauthorized();
  try {
    const rows = await sql`
      SELECT * FROM certificates WHERE user_id = ${user.id}
      ORDER BY issued_at DESC LIMIT 200`;
    return Response.json({ certificates: rows.map(toRecord) });
  } catch (error) {
    console.error('certificates fetch failed:', error);
    return Response.json({ error: 'Certificates unavailable — run the updated schema.sql' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const user = await requireUser(request);
  if (!user) return unauthorized();
  let body: any;
  try { body = await request.json(); } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  if (typeof body?.resultId !== 'string')
    return Response.json({ error: 'resultId is required' }, { status: 400 });
  try {
    const results = await sql`
      SELECT r.*, e.title AS exam_title, e.passing_score AS exam_passing_score,
             s.standards_track AS session_standards_track
      FROM exam_results r LEFT JOIN exams e ON e.id = r.exam_id
      LEFT JOIN exam_sessions s ON s.id = r.session_id
      WHERE r.id = ${body.resultId} AND r.user_id = ${user.id} LIMIT 1`;
    const result = results[0];
    if (!result) return Response.json({ error: 'Result not found' }, { status: 404 });
    // Only a server-graded paid attempt can earn a certificate; legacy
    // client-reported results (grading_source != 'server' / no session)
    // are never certifiable.
    if (result.grading_source !== 'server' || !result.session_id)
      return Response.json(
        { error: 'Certificates are issued only for server-graded certification exams. Please retake the certification exam.' },
        { status: 403 });
    const certTotal = Number(result.total_questions) ||
      (Array.isArray(result.answers) ? result.answers.length : 0);
    const certRaw = certTotal > 0
      ? (Number(result.correct_count ?? 0) / certTotal) * 100
      : Number(result.score);
    if (certRaw < Number(result.exam_passing_score ?? 70) ||
        result.attempt_type !== 'paid')
      return Response.json({ error: 'Certificates are issued only for passed certification exams' }, { status: 403 });
    if (user.type === 'free')
      return Response.json({ error: 'Premium account required for certification' }, { status: 403 });
    const existing = await sql`
      SELECT * FROM certificates WHERE result_id = ${result.id} LIMIT 1`;
    if (existing.length)
      return Response.json({ certificate: toRecord(existing[0]) });
    const rows = await sql`
      INSERT INTO certificates
        (verification_id, user_id, exam_id, result_id, holder_name,
         exam_title, score, grade, standards_track)
      VALUES (${newVerificationId()}, ${user.id}, ${result.exam_id}, ${result.id},
              ${user.name}, ${result.exam_title ?? 'Concrete QA/QC Examination'},
              ${result.score}, ${gradeForScore(Number(result.score))},
              ${normalizeStandardsTrack(result.session_standards_track) ?? 'both'})
      RETURNING *`;
    await auditLog(user.id, 'certificate_issued', 'certificate',
      rows[0].verification_id, { resultId: result.id, examId: result.exam_id });
    return Response.json({ certificate: toRecord(rows[0]) }, { status: 201 });
  } catch (error) {
    console.error('certificate issue failed:', error);
    return Response.json({ error: 'Could not issue certificate — run the updated schema.sql' }, { status: 503 });
  }
}
