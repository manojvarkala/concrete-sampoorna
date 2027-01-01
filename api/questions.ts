// Vercel serverless function: /api/questions?examId=..&standards=..
// Standards track resolution: residence country and nationality/origin are
// separate profile fields (a UAE resident may be Indian/Pakistani/Filipino).
// The system suggests a track from both; the candidate confirms it (profile
// or exam start, passed as ?standards=). A confirmed choice is always
// honoured — never forced by residence, nationality or IP. Indian is never
// the suggestion for non-Indian audiences; local standards come as modules.
// Question filtering: indian track = tags {indian,both},
// international = {international,both}, both = all tags.
//
// Only APPROVED question-bank rows are ever served. Unreviewed Gemini
// output and the per-track Gemini cache are NOT a fallback: when the
// approved bank is empty for a track the candidate gets a clear 404
// instead of an unreviewed paper, and a bank query error is a 503 —
// never an unfiltered retry that could leak out-of-track or unapproved
// questions. Approved rows are used even when there are fewer than
// total_questions (e.g. 5 approved for a 20-question exam): the paper is
// those approved questions. Every paper is shuffled with balanced
// correct-answer positions are shuffled per session (api/exam-sessions).
import sql from '../lib/db';
import { Question } from '../types';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';
import { rateLimit, tooManyRequests } from '../lib/rateLimit';
import { ensureSharedSubjectsColumn } from '../lib/questionBank';
import {
  StandardsTrack, allowedQuestionStandards, effectiveStandardsTrack,
  normalizeStandardsTrack, suggestStandardsTrack,
} from '../data/standards';

export const config = { runtime: 'edge' };

export async function GET(request: Request) {
    // Retired 2027-01-01 security audit: this preview served random
    // papers without consuming an attempt, allowing question-bank
    // harvesting. Live flow is /api/exam-sessions (attempt-counted).
    void request;
    return Response.json(
        { error: 'Questions are served only inside an exam session.' },
        { status: 410 });
    // Signed-in users only.
    if (!authConfigured()) return authNotConfigured();
    const user = await requireUser(request);
    if (!user) return unauthorized();
    const rl = await rateLimit('questions_fetch', `user:${user.id}`, 30, 3600);
    if (!rl.allowed) return tooManyRequests(rl.retryAfterSeconds);
    const { searchParams } = new URL(request.url);
    const examId = searchParams.get('examId');
    if (!examId) {
        return Response.json({ error: 'examId is required' }, { status: 400 });
    }
    const requested = searchParams.get('standards');
    if (requested !== null && !normalizeStandardsTrack(requested)) {
        return Response.json(
            { error: 'standards must be indian, international or both' }, { status: 400 });
    }

    try {
        // Exam-start choice (?standards=) is the candidate's confirmation and
        // wins. Otherwise: confirmed profile track, else the suggestion from
        // residence + nationality. A profile lookup failure is surfaced as
        // 503 rather than silently guessing a track.
        let track: StandardsTrack = normalizeStandardsTrack(requested) ?? 'international';
        if (!requested) {
            const profile = await sql`
                SELECT country, nationality, standards_track,
                       standards_track_confirmed
                FROM user_profiles WHERE user_id = ${user.id} LIMIT 1`;
            track = profile[0]?.standards_track_confirmed
                ? effectiveStandardsTrack(profile[0]?.country,
                    profile[0]?.standards_track, profile[0]?.nationality)
                : suggestStandardsTrack({
                    residenceCountry: profile[0]?.country,
                    nationality: profile[0]?.nationality,
                  }).suggestedTrack;
        }
        const allowed = allowedQuestionStandards(track);

        const examResult = await sql`
            SELECT title, total_questions FROM exams
            WHERE id = ${examId} AND is_active = TRUE;
        `;
        if (examResult.length === 0) {
            return Response.json({ error: 'Exam not found' }, { status: 404 });
        }
        const { title, total_questions } = examResult[0];
        const paperSize = Math.max(1, Number(total_questions) || 1);

        // ALL approved question-bank rows for this subject/track, up to
        // the paper size. Matching by subject title as well as exam_id
        // covers rows imported before exam_id was populated.
        // Answers/explanations NEVER leave the server here; grading is
        // server-side via /api/exam-sessions. This endpoint remains as a
        // question preview for backward compatibility (same array shape,
        // minus correctAnswer).
        const toQuestion = (r: any): Question | null => {
            const options = Array.isArray(r.options)
                ? r.options
                : [r.option_a, r.option_b, r.option_c, r.option_d];
            if (!r.question || options.length !== 4 ||
                options.some((o: any) => typeof o !== 'string' || !o.trim())) return null;
            return {
                id: r.id,
                question: r.question,
                options,
                standards: normalizeStandardsTrack(r.standards) ?? 'both',
            };
        };
        await ensureSharedSubjectsColumn();
        const rows = await sql`
            SELECT id, question, options, standards
            FROM question_bank
            WHERE (exam_id = ${examId} OR subject = ${title} OR ${title} = ANY(shared_subjects))
              AND status = 'approved'
              AND standards = ANY(${allowed})
            ORDER BY RANDOM() LIMIT 500`;
        // De-duplicate by question text (re-imports / legacy rows).
        const seen = new Set<string>();
        const bank = (rows.map(toQuestion).filter(Boolean) as Question[])
            .filter((q) => {
                const key = q.question.trim().toLowerCase().replace(/\s+/g, ' ');
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });
        if (bank.length === 0) {
            return Response.json(
                { error: 'No approved questions are available for this exam and standards track yet. Please try another track or check back later.' },
                { status: 404 });
        }
        return Response.json(bank.slice(0, paperSize), {
            headers: { 'X-Question-Source': 'question-bank',
              'X-Configured-Questions': String(paperSize),
              'X-Available-Questions': String(bank.length) },
        });
    } catch (error) {
        console.error(`Error fetching questions for examId ${examId}:`, error);
        return Response.json(
            { error: 'Questions are temporarily unavailable. Please try again later.' },
            { status: 503 });
    }
}
