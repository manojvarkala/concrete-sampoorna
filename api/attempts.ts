// Vercel serverless function: /api/attempts
// Signed-in users only. The user id always comes from the session cookie —
// a client-supplied userId is ignored (previously anyone could read/write
// any user's attempts by guessing an integer id).
import sql from '../lib/db';
import { Attempts } from '../types';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';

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
        await sql`
            INSERT INTO user_attempts (user_id, exam_id, attempt_type, attempt_count)
            VALUES (${user.id}, ${examId}, ${type}, 1)
            ON CONFLICT (user_id, exam_id, attempt_type)
            DO UPDATE SET attempt_count = user_attempts.attempt_count + 1;
        `;
        return Response.json({ message: 'Attempt saved successfully' }, { status: 200 });
    } catch (error) {
        console.error('Failed to save attempt:', error);
        return Response.json({ error: 'Failed to save attempt' }, { status: 500 });
    }
}
