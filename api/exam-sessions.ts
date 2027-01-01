// Vercel serverless function: /api/exam-sessions — server-side grading.
// POST {action:'start', examId, type:'practice'|'paid', standards?}
//   Creates (or resumes) a server exam session: question IDs and the
//   shuffled option order are stored server-side; the response carries
//   questions WITHOUT correctAnswer/explanation. Starting consumes one
//   attempt (limits enforced atomically, as /api/attempts did at submit).
// POST {action:'submit', sessionId, answers:(number|null)[]}
//   Grades against the bank server-side, writes exam_results with
//   grading_source='server', returns the result. Practice submissions
//   also return a per-question review (correct option + explanation);
//   paid submissions return score only, so the bank cannot be harvested
//   through certification papers. Submit is idempotent per session.
// GET ?sessionId= — resume/inspect an own session (no answers leaked
//   while active).
// Certificates are issued only from results produced here
// (api/certificates checks grading_source + session).
import sql from '../lib/db';
import { authConfigured, authNotConfigured, requireUser, unauthorized, SessionUser } from '../lib/auth';
import { isPremium } from '../lib/entitlements';
import { rateLimit, rateLimitIp, tooManyRequests } from '../lib/rateLimit';
import { shuffleArray } from '../lib/shuffleQuestions';
import { ensureSharedSubjectsColumn } from '../lib/questionBank';
import { FREE_PRACTICE_LIMIT, PAID_EXAM_LIMIT } from '../constants';
import {
  StandardsTrack, allowedQuestionStandards, effectiveStandardsTrack,
  normalizeStandardsTrack, suggestStandardsTrack,
} from '../data/standards';

export const config = { runtime: 'edge' };

const SUBMIT_GRACE_MINUTES = 5;

interface PaperQuestion {
  id: string; question: string; options: string[]; standards: string;
}

async function sessionQuestions(sessionId: string): Promise<PaperQuestion[]> {
  const rows = await sql`
    SELECT sq.question_id, sq.option_order, qb.question, qb.options, qb.standards
      FROM exam_session_questions sq
      JOIN question_bank qb ON qb.id = sq.question_id
     WHERE sq.session_id = ${sessionId}
     ORDER BY sq.position`;
  return rows.map((r: any) => {
    const original: string[] = Array.isArray(r.options) ? r.options : [];
    const order: number[] = Array.isArray(r.option_order) ? r.option_order : [0, 1, 2, 3];
    return {
      id: r.question_id,
      question: r.question,
      options: order.map((i) => original[i]),
      standards: normalizeStandardsTrack(r.standards) ?? 'both',
    };
  });
}

async function startResponse(session: any, resumed: boolean) {
  const questions = await sessionQuestions(session.id);
  return Response.json({
    sessionId: session.id,
    examId: session.exam_id,
    examTitle: session.exam_title ?? null,
    attemptType: session.attempt_type,
    standardsTrack: session.standards_track,
    passingScore: Number(session.passing_score),
    durationMinutes: Number(session.duration_minutes),
    startedAt: session.started_at,
    expiresAt: session.expires_at,
    resumed,
    configuredQuestions: session.configured_questions ?? questions.length,
    availableQuestions: session.available_questions ?? questions.length,
    servedQuestions: questions.length,
    shortfall: Math.max(0, Number(session.configured_questions ?? questions.length) - questions.length),
    questions,
  }, { status: resumed ? 200 : 201 });
}

async function resolveTrack(user: SessionUser, requested: unknown): Promise<StandardsTrack | null> {
  if (requested !== undefined && requested !== null) {
    return normalizeStandardsTrack(requested);
  }
  const profile = await sql`
    SELECT country, nationality, standards_track, standards_track_confirmed
      FROM user_profiles WHERE user_id = ${user.id} LIMIT 1`;
  return profile[0]?.standards_track_confirmed
    ? effectiveStandardsTrack(profile[0]?.country,
        profile[0]?.standards_track, profile[0]?.nationality)
    : suggestStandardsTrack({
        residenceCountry: profile[0]?.country,
        nationality: profile[0]?.nationality,
      }).suggestedTrack;
}

/** Balanced correct-answer slots, returned as option_order per question. */
function optionOrders(correctAnswers: number[]): number[][] {
  const slots = 4;
  const targets: number[] = [];
  while (targets.length + slots <= correctAnswers.length)
    targets.push(...shuffleArray([0, 1, 2, 3]));
  const rest = correctAnswers.length - targets.length;
  if (rest > 0) targets.push(...shuffleArray([0, 1, 2, 3]).slice(0, rest));
  const shuffledTargets = shuffleArray(targets);
  return correctAnswers.map((correct, i) => {
    const distractors = shuffleArray([0, 1, 2, 3].filter((x) => x !== correct));
    const order: number[] = [];
    let d = 0;
    for (let slot = 0; slot < slots; slot++)
      order.push(slot === shuffledTargets[i] ? correct : distractors[d++]);
    return order;
  });
}

async function start(request: Request, user: SessionUser, body: any) {
  const { examId, type } = body || {};
  if (typeof examId !== 'string' || (type !== 'practice' && type !== 'paid'))
    return Response.json({ error: 'examId and a valid type are required' }, { status: 400 });
  if (type === 'paid' && !(await isPremium(user)))
    return Response.json({ error: 'Premium account required for certification exams' }, { status: 403 });

  const byUser = await rateLimit('exam_start', `user:${user.id}`, 30, 3600);
  if (!byUser.allowed) return tooManyRequests(byUser.retryAfterSeconds);
  const byIp = await rateLimitIp(request, 'exam_start', 90, 3600);
  if (!byIp.allowed) return tooManyRequests(byIp.retryAfterSeconds);

  // Resume an active, unexpired session for the same exam/type instead
  // of consuming another attempt (page refresh, dropped connection).
  const active = await sql`
    SELECT s.*, e.title AS exam_title, e.passing_score, e.duration AS duration_minutes, e.total_questions AS configured_questions
      FROM exam_sessions s JOIN exams e ON e.id = s.exam_id
     WHERE s.user_id = ${user.id} AND s.exam_id = ${examId}
       AND s.attempt_type = ${type} AND s.status = 'active'
       AND s.expires_at > NOW()
     ORDER BY s.started_at DESC LIMIT 1`;
  if (active.length) return startResponse(active[0], true);

  const track = await resolveTrack(user, body.standards);
  if (!track)
    return Response.json({ error: 'standards must be indian, international or both' }, { status: 400 });

  const exams = await sql`
    SELECT id, title, total_questions, passing_score, duration
      FROM exams WHERE id = ${examId} AND is_active = TRUE LIMIT 1`;
  if (!exams.length) return Response.json({ error: 'Exam not found' }, { status: 404 });
  const exam = exams[0];
  const paperSize = Math.max(1, Number(exam.total_questions) || 1);
  const allowed = allowedQuestionStandards(track);
  await ensureSharedSubjectsColumn();

  const rows = await sql`
    SELECT id, question, options, correct_answer, standards
      FROM question_bank
     WHERE (exam_id = ${examId} OR subject = ${exam.title}
            OR ${exam.title} = ANY(shared_subjects))
       AND status = 'approved' AND standards = ANY(${allowed})
     ORDER BY RANDOM() LIMIT 500`;
  const seen = new Set<string>();
  const bank = rows.filter((r: any) => {
    const options = Array.isArray(r.options) ? r.options : [];
    const correct = Number(r.correct_answer);
    if (!r.question || options.length !== 4 ||
        options.some((o: any) => typeof o !== 'string' || !o.trim()) ||
        !Number.isInteger(correct) || correct < 0 || correct > 3) return false;
    const key = String(r.question).trim().toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const availableQuestions = bank.length;
  const paperBank = bank.slice(0, paperSize);
  if (!paperBank.length)
    return Response.json(
      { error: 'No approved questions are available for this exam and standards track yet. Please try another track or check back later.' },
      { status: 404 });

  const paper = shuffleArray(paperBank);
  const orders = optionOrders(paper.map((r: any) => Number(r.correct_answer)));
  const duration = Math.max(1, Number(exam.duration) || 30);

  const sessions = await sql`
    INSERT INTO exam_sessions
      (user_id, exam_id, attempt_type, standards_track, expires_at)
    VALUES (${user.id}, ${examId}, ${type}, ${track},
            NOW() + ((${duration}::int + ${SUBMIT_GRACE_MINUTES}::int) * INTERVAL '1 minute'))
    RETURNING *`;
  const session = sessions[0];
  try {
    for (let i = 0; i < paper.length; i++) {
      await sql`
        INSERT INTO exam_session_questions
          (session_id, position, question_id, option_order)
        VALUES (${session.id}, ${i}, ${paper[i].id},
                ${JSON.stringify(orders[i])}::jsonb)`;
    }
    // Consume the attempt atomically; no row back = limit reached.
    const limit = type === 'paid' ? PAID_EXAM_LIMIT
      : user.type === 'free' ? FREE_PRACTICE_LIMIT : null;
    const counted = limit === null
      ? await sql`
          INSERT INTO user_attempts (user_id, exam_id, attempt_type, attempt_count)
          VALUES (${user.id}, ${examId}, ${type}, 1)
          ON CONFLICT (user_id, exam_id, attempt_type)
          DO UPDATE SET attempt_count = user_attempts.attempt_count + 1
          RETURNING attempt_count`
      : await sql`
          INSERT INTO user_attempts (user_id, exam_id, attempt_type, attempt_count)
          VALUES (${user.id}, ${examId}, ${type}, 1)
          ON CONFLICT (user_id, exam_id, attempt_type)
          DO UPDATE SET attempt_count = user_attempts.attempt_count + 1
          WHERE user_attempts.attempt_count < ${limit}
          RETURNING attempt_count`;
    if (!counted.length) {
      await sql`DELETE FROM exam_sessions WHERE id = ${session.id}`;
      return Response.json(
        { error: `Attempt limit reached for this exam (${limit} ${type} attempts)` },
        { status: 403 });
    }
  } catch (error) {
    await sql`DELETE FROM exam_sessions WHERE id = ${session.id}`.catch(() => undefined);
    throw error;
  }
  return startResponse(
    { ...session, exam_title: exam.title, passing_score: exam.passing_score,
      duration_minutes: duration, configured_questions: paperSize,
      available_questions: availableQuestions }, false);
}

async function resultPayload(session: any) {
  const rows = await sql`
    SELECT r.*, e.title AS exam_title, e.passing_score AS exam_passing_score
      FROM exam_results r LEFT JOIN exams e ON e.id = r.exam_id
     WHERE r.id = ${session.result_id} LIMIT 1`;
  const r = rows[0];
  if (!r) return null;
  // Live exam_results has no passed/passing_score/correct_answers/
  // duration_seconds/standards_track columns: derive from live columns
  // (correct_count, total_questions, time_taken_seconds) + exams/session.
  const totalQuestions = Number(r.total_questions) ||
    (Array.isArray(r.answers) ? r.answers.length : 0);
  const correctAnswers = Number(r.correct_count ?? 0);
  const passingScore = Number(r.exam_passing_score ?? 70);
  const rawScore = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100
    : Number(r.score);
  const payload: any = {
    result: {
      id: r.id, examId: r.exam_id, examTitle: r.exam_title ?? null,
      attemptType: r.attempt_type,
      standardsTrack: normalizeStandardsTrack(session.standards_track) ?? 'both',
      score: Number(r.score), totalQuestions,
      correctAnswers, passingScore,
      passed: rawScore >= passingScore,
      durationSeconds: r.time_taken_seconds ?? null,
      gradingSource: r.grading_source, sessionId: session.id,
      completedAt: r.completed_at,
    },
  };
  if (session.attempt_type === 'practice') {
    const answers: (number | null)[] = Array.isArray(r.answers) ? r.answers : [];
    const reviewRows = await sql`
      SELECT sq.position, sq.option_order, qb.question, qb.options,
             qb.correct_answer, qb.explanation
        FROM exam_session_questions sq
        JOIN question_bank qb ON qb.id = sq.question_id
       WHERE sq.session_id = ${session.id} ORDER BY sq.position`;
    payload.review = reviewRows.map((q: any, i: number) => {
      const order: number[] = Array.isArray(q.option_order) ? q.option_order : [0, 1, 2, 3];
      const correctDisplayed = order.indexOf(Number(q.correct_answer));
      return {
        question: q.question,
        options: order.map((x) => q.options[x]),
        selectedOption: answers[i] ?? null,
        correctOption: correctDisplayed,
        isCorrect: answers[i] === correctDisplayed,
        explanation: q.explanation ?? null,
      };
    });
  }
  return payload;
}

async function submit(user: SessionUser, body: any) {
  const { sessionId, answers } = body || {};
  if (typeof sessionId !== 'string')
    return Response.json({ error: 'sessionId is required' }, { status: 400 });
  const byUser = await rateLimit('exam_submit', `user:${user.id}`, 60, 3600);
  if (!byUser.allowed) return tooManyRequests(byUser.retryAfterSeconds);

  const sessions = await sql`
    SELECT * FROM exam_sessions
     WHERE id = ${sessionId} AND user_id = ${user.id} LIMIT 1`;
  const session = sessions[0];
  if (!session) return Response.json({ error: 'Exam session not found' }, { status: 404 });
  if (session.status === 'submitted' && session.result_id) {
    const payload = await resultPayload(session);
    if (payload) return Response.json(payload);
  }
  if (session.status !== 'active' ||
      new Date(session.expires_at).getTime() < Date.now()) {
    await sql`UPDATE exam_sessions SET status = 'expired'
               WHERE id = ${session.id} AND status = 'active'`;
    return Response.json(
      { error: 'This exam session has expired. Start a new attempt.' },
      { status: 410 });
  }

  const paper = await sql`
    SELECT sq.position, sq.option_order, qb.correct_answer
      FROM exam_session_questions sq
      JOIN question_bank qb ON qb.id = sq.question_id
     WHERE sq.session_id = ${session.id} ORDER BY sq.position`;
  if (!Array.isArray(answers) || answers.length > paper.length ||
      answers.some((a: any) => a !== null && a !== undefined &&
        (!Number.isInteger(a) || a < 0 || a > 3)))
    return Response.json(
      { error: `answers must be an array of ${paper.length} option indexes or nulls` },
      { status: 400 });
  // Tolerate sparse/short arrays from the client: unanswered = null.
  const normalizedAnswers: (number | null)[] =
    Array.from({ length: paper.length }, (_, i) =>
      Number.isInteger(answers[i]) ? answers[i] : null);

  // Claim the session exactly once; a concurrent/duplicate submit then
  // returns the stored result instead of grading twice.
  const claimed = await sql`
    UPDATE exam_sessions SET status = 'submitted', submitted_at = NOW()
     WHERE id = ${session.id} AND status = 'active' RETURNING *`;
  if (!claimed.length) {
    const again = await sql`SELECT * FROM exam_sessions WHERE id = ${session.id} LIMIT 1`;
    const payload = again[0]?.result_id ? await resultPayload(again[0]) : null;
    if (payload) return Response.json(payload);
    return Response.json({ error: 'Submission already in progress' }, { status: 409 });
  }

  let correct = 0;
  paper.forEach((q: any, i: number) => {
    const order: number[] = Array.isArray(q.option_order) ? q.option_order : [0, 1, 2, 3];
    const selected = normalizedAnswers[i];
    if (selected !== null && order[selected] === Number(q.correct_answer)) correct++;
  });
  const total = paper.length;
  const rawScore = (correct / total) * 100;
  const exams = await sql`
    SELECT title, passing_score FROM exams WHERE id = ${session.exam_id} LIMIT 1`;
  void Number(exams[0]?.passing_score ?? 70); // pass/fail derived in resultPayload
  const durationSeconds = Math.max(0, Math.round(
    (Date.now() - new Date(session.started_at).getTime()) / 1000));

  let results: any[];
  try {
  const totalAnswered = normalizedAnswers.filter((a) => a !== null).length;
  results = await sql`
    INSERT INTO exam_results
      (user_id, exam_id, attempt_type, score, total_answered,
       correct_count, answers, time_taken_seconds, completed_at,
       session_id, grading_source, total_questions)
    VALUES (${user.id}, ${session.exam_id}, ${session.attempt_type},
            ${Math.round(rawScore)}, ${totalAnswered}, ${correct},
            ${JSON.stringify(normalizedAnswers)}::jsonb,
            ${durationSeconds}, NOW(),
            ${session.id}, 'server', ${total})
    RETURNING *`;
  await sql`UPDATE exam_sessions SET result_id = ${results[0].id}
             WHERE id = ${session.id}`;
  } catch (error) {
    // Never leave a session claimed-but-resultless: reopen for retry.
    await sql`UPDATE exam_sessions SET status = 'active', submitted_at = NULL
               WHERE id = ${session.id} AND result_id IS NULL`.catch(() => undefined);
    throw error;
  }
  const payload = await resultPayload({ ...session, result_id: results[0].id });
  return Response.json(payload, { status: 201 });
}

export async function GET(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const user = await requireUser(request);
  if (!user) return unauthorized();
  const sessionId = new URL(request.url).searchParams.get('sessionId');
  if (!sessionId)
    return Response.json({ error: 'sessionId is required' }, { status: 400 });
  try {
    const rows = await sql`
      SELECT s.*, e.title AS exam_title, e.passing_score,
             e.duration AS duration_minutes
        FROM exam_sessions s JOIN exams e ON e.id = s.exam_id
       WHERE s.id = ${sessionId} AND s.user_id = ${user.id} LIMIT 1`;
    if (!rows.length)
      return Response.json({ error: 'Exam session not found' }, { status: 404 });
    if (rows[0].status === 'submitted' && rows[0].result_id) {
      const payload = await resultPayload(rows[0]);
      if (payload) return Response.json(payload);
    }
    if (rows[0].status !== 'active' ||
        new Date(rows[0].expires_at).getTime() < Date.now()) {
      await sql`UPDATE exam_sessions SET status = 'expired'
                 WHERE id = ${rows[0].id} AND status = 'active'`;
      return Response.json(
        { error: 'This exam session has expired. Start a new attempt.' },
        { status: 410 });
    }
    return startResponse(rows[0], true);
  } catch (error) {
    console.error('exam session fetch failed:', error);
    return Response.json(
      { error: 'Exam sessions unavailable — run the server-grading migration in Neon first.' },
      { status: 503 });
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
  try {
    if (body?.action === 'start') return await start(request, user, body);
    if (body?.action === 'submit') return await submit(user, body);
    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('exam session failed:', error);
    return Response.json(
      { error: 'Exam session unavailable — run the server-grading migration in Neon first.' },
      { status: 503 });
  }
}
