// Vercel serverless function: /api/questions?examId=..&standards=..
// Standards track resolution: residence country and nationality/origin are
// separate profile fields (a UAE resident may be Indian/Pakistani/Filipino).
// The system suggests a track from both; the candidate confirms it (profile
// or exam start, passed as ?standards=). A confirmed choice is always
// honoured — never forced by residence, nationality or IP. Indian is never
// the suggestion for non-Indian audiences; local standards come as modules.
// Question filtering: indian track = tags {indian,both},
// international = {international,both}, both = all tags.
// Source order: approved question_bank rows for the track -> per-track
// Gemini cache -> Gemini generated for the track. Approved rows are used
// even when there are fewer than total_questions (e.g. 5 approved for a
// 20-question exam): the paper is those approved questions, never a
// 3-question sample fallback. Every paper is shuffled with balanced
// correct-answer positions (lib/shuffleQuestions).
import sql from '../lib/db';
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from '../types';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';
import { shuffleQuestions } from '../lib/shuffleQuestions';
import {
  StandardsTrack, allowedQuestionStandards, effectiveStandardsTrack,
  normalizeStandardsTrack, questionMatchesTrack, standardsPromptGuidance,
  suggestStandardsTrack,
} from '../data/standards';

export const config = { runtime: 'edge' };

const API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;
const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

const questionSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.INTEGER },
            standards: { type: Type.STRING, enum: ['indian', 'international', 'both'] },
        },
        required: ["question", "options", "correctAnswer", "standards"],
    },
};

async function generateWithGemini(
    topic: string, count: number, track: StandardsTrack,
): Promise<Question[]> {
    if (!ai) throw new Error('GEMINI_API_KEY is not set');
    const prompt = `You are a concrete technologist and QA/QC examiner. Generate ${count} distinct, high-quality multiple-choice questions for a Concrete QA/QC exam about "${topic}". Each question must have exactly 4 options. Ensure the correctAnswer is the correct 0-based index of the answer in the options array. The questions should be challenging and cover key aspects of the topic.
${standardsPromptGuidance(track)}
Tag every question with its standards value. Never copy text from any standard.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: questionSchema,
            temperature: 0.8,
        },
    });

    const parsed = JSON.parse(response.text.trim()) as Question[];
    // Enforce the track even if the model mis-tags: drop out-of-track rows.
    const filtered = parsed
        .map((q) => ({ ...q, standards: normalizeStandardsTrack(q.standards) ?? 'both' }))
        .filter((q) => questionMatchesTrack(q.standards, track));
    if (filtered.length < Math.ceil(count / 2))
        throw new Error('Generated questions did not match the standards track');
    return filtered;
}

export async function GET(request: Request) {
    // Signed-in users only: anonymous calls could burn Gemini quota/cost.
    if (!authConfigured()) return authNotConfigured();
    const user = await requireUser(request);
    if (!user) return unauthorized();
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
        // residence + nationality.
        let track: StandardsTrack = normalizeStandardsTrack(requested) ?? 'international';
        if (!requested) {
            try {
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
            } catch {
                track = 'international'; // profile not migrated yet
            }
        }
        const allowed = allowedQuestionStandards(track);

        const examResult = await sql`
            SELECT title, topic, total_questions FROM exams WHERE id = ${examId};
        `;
        if (examResult.length === 0) {
            return Response.json({ error: 'Exam not found' }, { status: 404 });
        }
        const { title, topic, total_questions } = examResult[0];
        const paperSize = Math.max(1, Number(total_questions) || 1);

        // 1. ALL approved question-bank rows for this subject/track, up to
        // the paper size. Fewer approved rows than total_questions is NOT
        // a reason to discard them: with 5 approved for a 20-question exam
        // the candidate sits those 5 approved questions. Matching by
        // subject title as well as exam_id covers rows imported before
        // exam_id was populated.
        const toQuestion = (r: any): Question | null => {
            const options = Array.isArray(r.options)
                ? r.options
                : [r.option_a, r.option_b, r.option_c, r.option_d];
            const correctAnswer = Number(r.correct_answer);
            if (!r.question || options.length !== 4 ||
                options.some((o: any) => typeof o !== 'string' || !o.trim()) ||
                !Number.isInteger(correctAnswer) ||
                correctAnswer < 0 || correctAnswer > 3) return null;
            return {
                question: r.question,
                options,
                correctAnswer,
                standards: normalizeStandardsTrack(r.standards) ?? 'both',
            };
        };
        let bank: Question[] = [];
        try {
            const rows = await sql`
                SELECT question, options, correct_answer, standards
                FROM question_bank
                WHERE (exam_id = ${examId} OR subject = ${title})
                  AND status = 'approved'
                  AND standards = ANY(${allowed})
                ORDER BY RANDOM() LIMIT ${paperSize}`;
            bank = rows.map(toQuestion).filter(Boolean) as Question[];
        } catch {
            // standards column not migrated yet: approved rows predate
            // tracks and are all 'both', so serve them unfiltered rather
            // than falling through to cache/Gemini/sample questions.
            try {
                const rows = await sql`
                    SELECT question, options, correct_answer
                    FROM question_bank
                    WHERE (exam_id = ${examId} OR subject = ${title})
                      AND status = 'approved'
                    ORDER BY RANDOM() LIMIT ${paperSize}`;
                bank = rows.map(toQuestion).filter(Boolean) as Question[];
            } catch { /* question_bank not migrated yet — fall through */ }
        }
        // De-duplicate by question text (re-imports / legacy rows).
        const seen = new Set<string>();
        bank = bank.filter((q) => {
            const key = q.question.trim().toLowerCase().replace(/\s+/g, ' ');
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
        if (bank.length > 0) {
            return Response.json(shuffleQuestions(bank));
        }

        // 2. Per-track cache (legacy questions_cache is exam-only, unused here
        //    so tracks can never leak into each other).
        try {
            const cacheResult = await sql`
                SELECT questions FROM questions_cache_by_track
                WHERE exam_id = ${examId} AND standards_track = ${track}
                  AND cached_at > NOW() - INTERVAL '24 hours'`;
            if (cacheResult.length > 0) {
                const cached = (cacheResult[0].questions as Question[])
                    .filter((q) => questionMatchesTrack(q.standards, track));
                // Never serve a stub paper (the old 3-question bug).
                if (cached.length >= Math.min(5, paperSize))
                    return Response.json(shuffleQuestions(cached.slice(0, paperSize)));
            }
        } catch { /* cache table not migrated yet */ }

        // 3. Generate for the track and cache per track.
        const newQuestions = await generateWithGemini(topic, paperSize, track);
        try {
            await sql`
                INSERT INTO questions_cache_by_track
                    (exam_id, standards_track, questions, cached_at)
                VALUES (${examId}, ${track}, ${JSON.stringify(newQuestions)}, NOW())
                ON CONFLICT (exam_id, standards_track) DO UPDATE
                SET questions = ${JSON.stringify(newQuestions)}, cached_at = NOW()`;
        } catch { /* cache is best-effort */ }

        return Response.json(shuffleQuestions(newQuestions.slice(0, paperSize)));

    } catch (error) {
        console.error(`Error processing questions for examId ${examId}:`, error);
        return Response.json({ error: 'Failed to generate or fetch questions' }, { status: 500 });
    }
}
