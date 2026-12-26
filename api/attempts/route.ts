// Path: /api/attempts/route.ts
import { NextResponse } from 'next/server';
import sql from '../../lib/db';
import { Attempts } from '../../types';

export const runtime = 'edge';

// GET handler to fetch all attempts for a user
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
        return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    try {
        const results = await sql`
            SELECT exam_id, attempt_type, attempt_count 
            FROM user_attempts 
            WHERE user_id = ${Number(userId)};
        `;
        
        const attempts: Attempts = {};
        for (const row of results) {
            const key = `${row.exam_id}_${row.attempt_type}`;
            attempts[key] = row.attempt_count;
        }

        return NextResponse.json(attempts, { status: 200 });
    } catch (error) {
        console.error('Failed to fetch attempts:', error);
        return NextResponse.json({ error: 'Failed to fetch attempts' }, { status: 500 });
    }
}

// POST handler to save/update an attempt
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { userId, examId, type } = body;

        if (!userId || !examId || !type) {
             return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Use INSERT ... ON CONFLICT to either create a new attempt record or increment an existing one.
        await sql`
            INSERT INTO user_attempts (user_id, exam_id, attempt_type, attempt_count)
            VALUES (${userId}, ${examId}, ${type}, 1)
            ON CONFLICT (user_id, exam_id, attempt_type)
            DO UPDATE SET attempt_count = user_attempts.attempt_count + 1;
        `;
        
        return NextResponse.json({ message: 'Attempt saved successfully' }, { status: 200 });

    } catch (error) {
        console.error('Failed to save attempt:', error);
        return NextResponse.json({ error: 'Failed to save attempt' }, { status: 500 });
    }
}