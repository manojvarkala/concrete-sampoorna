// MODULE: exam-history — /api/results
// GET: own completed-exam history (newest first).
// POST: record a completed attempt. NOTE: score is still client-reported
// (grading is client-side today) — server-side grading must replace this
// before paid certification launch (docs/ARCHITECTURE.md). The
// user_attempts counter/limits flow is unchanged and separate.
import sql from '../lib/db';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';
import { normalizeStandardsTrack } from '../data/standards';

export const config = { runtime: 'edge' };

const isInt = (v: unknown, min: number, max: number) =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

function toRecord(row: any) {
  return {
    id: row.id,
    userId: row.user_id,
    examId: row.exam_id,
    examTitle: row.exam_title ?? null,
    attemptType: row.attempt_type,
    standardsTrack: normalizeStandardsTrack(row.standards_track) ?? 'both',
    score: Number(row.score),
    totalQuestions: row.total_questions,
    correctAnswers: row.correct_answers,
    passingScore: row.passing_score,
    passed: row.passed,
    durationSeconds: row.duration_seconds ?? null,
    questionSource: row.question_source,
    startedAt: row.started_at ?? null,
    completedAt: row.completed_at,
  };
}

export async function GET(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const user = await requireUser(request);
  if (!user) return unauthorized();
  try {
    const rows = await sql`
      SELECT r.*, e.title AS exam_title
      FROM exam_results r LEFT JOIN exams e ON e.id = r.exam_id
      WHERE r.user_id = ${user.id}
      ORDER BY r.completed_at DESC LIMIT 200`;
    return Response.json({ results: rows.map(toRecord) });
  } catch (error) {
    console.error('results fetch failed:', error);
    return Response.json({ error: 'History unavailable — run the updated schema.sql' }, { status: 503 });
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
  const { examId, attemptType, score, totalQuestions, correctAnswers, passingScore } = body || {};
  if (typeof examId !== 'string' || (attemptType !== 'practice' && attemptType !== 'paid'))
    return Response.json({ error: 'examId and a valid attemptType are required' }, { status: 400 });
  if (attemptType === 'paid' && user.type === 'free')
    return Response.json({ error: 'Premium account required for certification exams' }, { status: 403 });
  if (typeof score !== 'number' || score < 0 || score > 100 ||
      !isInt(totalQuestions, 1, 500) || !isInt(correctAnswers, 0, totalQuestions) ||
      !isInt(passingScore, 0, 100))
    return Response.json({ error: 'Invalid result values' }, { status: 400 });
  const standardsTrack = body.standardsTrack === undefined
    ? 'both' : normalizeStandardsTrack(body.standardsTrack);
  if (!standardsTrack)
    return Response.json({ error: 'standardsTrack must be indian, international or both' }, { status: 400 });
  const durationSeconds = isInt(body.durationSeconds, 0, 86400) ? body.durationSeconds : null;
  const questionSource = ['gemini', 'question-bank', 'sample'].includes(body.questionSource)
    ? body.questionSource : 'gemini';
  try {
    const rows = await sql`
      INSERT INTO exam_results
        (user_id, exam_id, attempt_type, standards_track, score, total_questions, correct_answers,
         passing_score, passed, duration_seconds, answers, question_source)
      VALUES (${user.id}, ${examId}, ${attemptType}, ${standardsTrack}, ${score}, ${totalQuestions},
              ${correctAnswers}, ${passingScore}, ${score >= passingScore},
              ${durationSeconds},
              ${body.answers ? JSON.stringify(body.answers) : null}::jsonb,
              ${questionSource})
      RETURNING *`;
    return Response.json({ result: toRecord(rows[0]) }, { status: 201 });
  } catch (error) {
    console.error('result save failed:', error);
    return Response.json({ error: 'Could not save result — run the updated schema.sql' }, { status: 503 });
  }
}
