// Vercel serverless function: /api/attempts
// Signed-in users only. The user id always comes from the session cookie —
// a client-supplied userId is ignored (previously anyone could read/write
// any user's attempts by guessing an integer id).
import sql from '../lib/db';
import { Attempts } from '../types';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';
import { FREE_PRACTICE_LIMIT, PAID_EXAM_LIMIT } from '../constants';

export const config = { runtime: 'edge' };

export async function GET(request: Request) {
    if (!authConfigured()) return authNotConfigured();
    const user = await requireUser(request);
    if (!user) return unauthorized();
    try {
        const results = await sql`
            SELECT exam_id, attempt_type, attempt_count
            FROM user_attempts
            WHERE user_id = ${user.id};
        `;
        const attempts: Attempts = {};
        for (const row of results) {
            attempts[`${row.exam_id}_${row.attempt_type}`] = row.attempt_count;
        }
        return Response.json(attempts, { status: 200 });
    } catch (error) {
        console.error('Failed to fetch attempts:', error);
        return Response.json({ error: 'Failed to fetch attempts' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    // Retired 2027-01-01 security audit: attempt consumption belongs
    // solely to /api/exam-sessions start, atomically with paper issue.
    void request;
    return Response.json(
        { error: 'Attempts are counted when an exam session starts.' },
        { status: 410 });
    if (!authConfigured()) return authNotConfigured();
    const user = await requireUser(request);
    if (!user) return unauthorized();
    try {
        const body = await request.json();
        const { examId, type } = body || {};
        if (!examId || (type !== 'practice' && type !== 'paid')) {
             return Response.json({ error: 'examId and a valid type are required' }, { status: 400 });
        }
        if (type === 'paid' && user.type === 'free') {
             return Response.json({ error: 'Premium account required for certification exams' }, { status: 403 });
        }
        // Server-side attempt limits (mirror ExamCard): free practice is
        // capped per exam, premium/admin practice is unlimited, and
        // certification attempts are capped for everyone. The increment
        // is atomic: the ON CONFLICT update only fires while the stored
        // count is under the limit, so concurrent submits cannot race
        // past it. No row returned = limit already reached.
        const limit = type === 'paid' ? PAID_EXAM_LIMIT
            : user.type === 'free' ? FREE_PRACTICE_LIMIT : null;
        const rows = limit === null
            ? await sql`
                INSERT INTO user_attempts (user_id, exam_id, attempt_type, attempt_count)
                VALUES (${user.id}, ${examId}, ${type}, 1)
                ON CONFLICT (user_id, exam_id, attempt_type)
                DO UPDATE SET attempt_count = user_attempts.attempt_count + 1
                RETURNING attempt_count;`
            : await sql`
                INSERT INTO user_attempts (user_id, exam_id, attempt_type, attempt_count)
                VALUES (${user.id}, ${examId}, ${type}, 1)
                ON CONFLICT (user_id, exam_id, attempt_type)
                DO UPDATE SET attempt_count = user_attempts.attempt_count + 1
                WHERE user_attempts.attempt_count < ${limit}
                RETURNING attempt_count;`;
        if (rows.length === 0) {
             return Response.json(
                 { error: `Attempt limit reached for this exam (${limit} ${type} attempts)` },
                 { status: 403 });
        }
        return Response.json(
            { message: 'Attempt saved successfully', attemptCount: rows[0].attempt_count },
            { status: 200 });
    } catch (error) {
        console.error('Failed to save attempt:', error);
        return Response.json({ error: 'Failed to save attempt' }, { status: 500 });
    }
}
