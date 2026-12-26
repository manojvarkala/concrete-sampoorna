// Vercel serverless function: /api/exams
import sql from '../lib/db';
import { ExamConfig } from '../types';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';

export const config = { runtime: 'edge' };

// GET handler to fetch all exams
export async function GET() {
  try {
    // Select snake_case columns from the database
    const queryResult = await sql`
        SELECT id, title, topic, duration, total_questions, passing_score 
        FROM exams ORDER BY title;
    `;

    // Map snake_case from DB to camelCase for the frontend
    const exams: ExamConfig[] = queryResult.map((row: any) => ({
        id: row.id,
        title: row.title,
        topic: row.topic,
        duration: row.duration,
        totalQuestions: row.total_questions,
        passingScore: row.passing_score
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

        // Use snake_case for column names in the SQL query
        await sql`
            UPDATE exams
            SET title = ${title},
                topic = ${topic},
                duration = ${duration},
                total_questions = ${totalQuestions},
                passing_score = ${passingScore}
            WHERE id = ${id}
        `;

        // When an exam config changes, we should invalidate the question cache for it.
        await sql`DELETE FROM questions_cache WHERE exam_id = ${id}`;

        return Response.json({ message: 'Exam updated successfully' }, { status: 200 });
    } catch (error) {
        console.error('Failed to update exam:', error);
        return Response.json({ error: 'Failed to update exam' }, { status: 500 });
    }
}