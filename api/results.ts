// MODULE: exam-history — /api/results
// GET: own completed-exam history (newest first).
// POST: retired — client-reported scores are rejected (410). Results
// are written only by server-side grading in api/exam-sessions.
import sql from '../lib/db';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';
import { normalizeStandardsTrack } from '../data/standards';

export const config = { runtime: 'edge' };

function toRecord(row: any) {
  // Live columns only: correct_count/total_answered/time_taken_seconds;
  // passed/passingScore/standardsTrack derived from exams + session.
  const totalQuestions = Number(row.total_questions) ||
    (Array.isArray(row.answers) ? row.answers.length : 0);
  const correctAnswers = Number(row.correct_count ?? 0);
  const passingScore = Number(row.exam_passing_score ?? 70);
  const rawScore = totalQuestions > 0
    ? (correctAnswers / totalQuestions) * 100 : Number(row.score);
  return {
    id: row.id,
    userId: row.user_id,
    examId: row.exam_id,
    examTitle: row.exam_title ?? null,
    attemptType: row.attempt_type,
    standardsTrack: normalizeStandardsTrack(row.session_standards_track) ?? 'both',
    score: Number(row.score),
    totalQuestions,
    correctAnswers,
    passingScore,
    passed: rawScore >= passingScore,
    durationSeconds: row.time_taken_seconds ?? null,
    questionSource: 'question-bank',
    gradingSource: row.grading_source ?? 'legacy-client',
    sessionId: row.session_id ?? null,
    startedAt: row.session_started_at ?? null,
    completedAt: row.completed_at,
  };
}

export async function GET(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const user = await requireUser(request);
  if (!user) return unauthorized();
  try {
    const rows = await sql`
      SELECT r.*, e.title AS exam_title, e.passing_score AS exam_passing_score,
             s.standards_track AS session_standards_track,
             s.started_at AS session_started_at
      FROM exam_results r LEFT JOIN exams e ON e.id = r.exam_id
      LEFT JOIN exam_sessions s ON s.id = r.session_id
      WHERE r.user_id = ${user.id}
      ORDER BY r.completed_at DESC LIMIT 200`;
    return Response.json({ results: rows.map(toRecord) });
  } catch (error) {
    console.error('results fetch failed:', error);
    return Response.json({ error: 'History unavailable — run the updated schema.sql' }, { status: 503 });
  }
}

export async function POST() {
  // Client-reported scores are no longer accepted: results are created
  // only by server-side grading in POST /api/exam-sessions
  // {action:'submit'}. This closes certificate forgery via a crafted
  // score payload; legacy client-graded rows stay readable via GET but
  // cannot earn certificates.
  return Response.json(
    { error: 'Results are graded server-side. Submit your answers via the exam session.' },
    { status: 410 });
}
