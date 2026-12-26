// Vercel serverless function: /api/questions
import sql from '../lib/db';
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from '../types';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';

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
        },
        required: ["question", "options", "correctAnswer"],
    },
};

async function generateWithGemini(topic: string, count: number): Promise<Question[]> {
    if (!ai) throw new Error('GEMINI_API_KEY is not set');
    const prompt = `You are a concrete technologist and QA/QC examiner. Generate ${count} distinct, high-quality multiple-choice questions for a Concrete QA/QC exam about "${topic}". Each question must have exactly 4 options. Ensure the correctAnswer is the correct 0-based index of the answer in the options array. The questions should be challenging and cover key aspects of the topic.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: questionSchema,
            temperature: 0.8,
        },
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as Question[];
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

    try {
        // 1. Check for cached questions
        const cacheResult = await sql`
            SELECT questions, cached_at FROM questions_cache
            WHERE exam_id = ${examId} AND cached_at > NOW() - INTERVAL '24 hours';
        `;

        if (cacheResult.length > 0) {
            return Response.json(cacheResult[0].questions);
        }

        // 2. If not cached, get exam topic and generate new questions
        const examResult = await sql`
            SELECT topic, total_questions FROM exams WHERE id = ${examId};
        `;

        if (examResult.length === 0) {
            return Response.json({ error: 'Exam not found' }, { status: 404 });
        }
        
        const { topic, total_questions } = examResult[0];
        const newQuestions = await generateWithGemini(topic, total_questions);
        
        // 3. Cache the new questions in the database
        await sql`
            INSERT INTO questions_cache (exam_id, questions, cached_at)
            VALUES (${examId}, ${JSON.stringify(newQuestions)}, NOW())
            ON CONFLICT (exam_id) DO UPDATE
            SET questions = ${JSON.stringify(newQuestions)}, cached_at = NOW();
        `;
        
        return Response.json(newQuestions);

    } catch (error) {
        console.error(`Error processing questions for examId ${examId}:`, error);
        return Response.json({ error: 'Failed to generate or fetch questions' }, { status: 500 });
    }
}