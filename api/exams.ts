// Vercel serverless function: /api/exams
import sql from '../lib/db';
import { ExamConfig } from '../types';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';
import { ensureSharedSubjectsColumn } from '../lib/questionBank';

export const config = { runtime: 'edge' };

// GET handler to fetch all exams
export async function GET() {
  try {
    // Select snake_case columns from the database
    await ensureSharedSubjectsColumn().catch(() => undefined);
    const queryResult = await sql`
        SELECT e.id, e.title, e.topic, e.duration, e.total_questions, e.passing_score,
          (SELECT COUNT(*)::int FROM question_bank q WHERE q.status='approved'
             AND (q.exam_id = e.id OR q.subject = e.title OR e.title = ANY(q.shared_subjects))) AS approved_questions
        FROM exams e WHERE e.is_active = TRUE ORDER BY e.title;
    `;

    // Map snake_case from DB to camelCase for the frontend
    const exams: ExamConfig[] = queryResult.map((row: any) => ({
        id: row.id,
        title: row.title,
        topic: row.topic,
        duration: row.duration,
        totalQuestions: row.total_questions,
        passingScore: row.passing_score,
        approvedQuestions: row.approved_questions ?? null
    }));

    return Response.json(exams, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch exams:', error);
    return Response.json({ error: 'Failed to fetch exams' }, { status: 500 });
  }
}

// POST handler to update an exam — ADMIN ONLY (was previously open to anyone).
export async function POST(request: Request) {
    if (!authConfigured()) return authNotConfigured();
    const admin = await requireUser(request, ['admin']);
    if (!admin) return unauthorized('Admin sign-in required');
    try {
        const body: ExamConfig = await request.json();
        
        // Destructure camelCase from the request body
        const { id, title, topic, duration, totalQuestions, passingScore } = body;

        if (!id || !title || !topic || duration === undefined || totalQuestions === undefined || passingScore === undefined) {
             return Response.json({ error: 'Missing required fields' }, { status: 400 });
        }
        if (typeof title !== 'string' || title.length > 255 || typeof topic !== 'string' || topic.length > 2000 ||
            !Number.isInteger(duration) || duration < 1 || duration > 600 ||
            !Number.isInteger(totalQuestions) || totalQuestions < 1 || totalQuestions > 200 ||
            !Number.isInteger(passingScore) || passingScore < 1 || passingScore > 100) {
             return Response.json({ error: 'Invalid exam configuration values' }, { status: 400 });
        }

        // Use snake_case for column names in the SQL query. RETURNING
        // tells us whether the exam exists at all (404, not a silent
        // no-op success); a malformed id can never match a row either.
        if (typeof id !== 'string' ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
             return Response.json({ error: 'Exam not found' }, { status: 404 });
        }
        const updated = await sql`
            UPDATE exams
            SET title = ${title},
                topic = ${topic},
                duration = ${duration},
                total_questions = ${totalQuestions},
                passing_score = ${passingScore}
            WHERE id = ${id}
            RETURNING id
        `;
        if (updated.length === 0) {
             return Response.json({ error: 'Exam not found' }, { status: 404 });
        }

        // When an exam config changes, invalidate both question caches
        // (legacy exam-only cache and the per-standards-track cache).
        await sql`DELETE FROM questions_cache WHERE exam_id = ${id}`;
        await sql`DELETE FROM questions_cache_by_track WHERE exam_id = ${id}`;

        return Response.json({ message: 'Exam updated successfully' }, { status: 200 });
    } catch (error) {
        console.error('Failed to update exam:', error);
        return Response.json({ error: 'Failed to update exam' }, { status: 500 });
    }
}