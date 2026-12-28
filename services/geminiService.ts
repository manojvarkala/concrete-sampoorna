import { Question } from '../types';
import { StandardsTrack, questionMatchesTrack } from '../data/standards';

/** Drop malformed/duplicate rows so a paper never repeats a question. */
const cleanQuestions = (rows: Question[], track: StandardsTrack): Question[] => {
    const seen = new Set<string>();
    return rows.filter((q) => {
        if (!q?.question || !Array.isArray(q.options) || q.options.length !== 4)
            return false;
        if (!questionMatchesTrack(q.standards, track)) return false;
        const key = q.question.trim().toLowerCase().replace(/\s+/g, ' ');
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
};

export interface GeneratedPaper {
    questions: Question[];
    /** Where the paper came from, e.g. 'question-bank' (approved rows only). */
    questionSource: string;
}

/**
 * Fetch an exam paper from /api/questions. There is deliberately NO
 * silent sample/mock fallback: on any API error this throws with the
 * server's message so the candidate sees a clear error instead of
 * sitting an unreviewed or sample paper — above all on a paid
 * certification attempt, where a substituted paper would be wrong.
 */
export const generateQuestions = async (
    examId: string, topic: string, count: number, track: StandardsTrack = 'both',
): Promise<GeneratedPaper> => {
    void topic; // kept for call-site compatibility; the API resolves by examId
    let response: Response;
    try {
        response = await fetch(`/api/questions?examId=${encodeURIComponent(examId)}&standards=${track}`);
    } catch {
        throw new Error('Could not reach the exam server. Check your connection and try again.');
    }
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Could not load exam questions (${response.status}). Please try again later.`);
    }
    const parsedQuestions = await response.json().catch(() => null);
    if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
        throw new Error('No approved questions are available for this exam and standards track yet.');
    }
    // Client-side guard as well: never show out-of-track questions.
    // NOTE: papers carry no correctAnswer any more — the live exam flow
    // uses server sessions (modulesApi.startExamSession); this fetcher
    // is retained only for backward compatibility.
    const cleaned = cleanQuestions(parsedQuestions as Question[], track);
    if (!cleaned.length)
        throw new Error('No approved questions are available for this exam and standards track yet.');
    return {
        questions: cleaned.slice(0, Math.max(1, count)),
        questionSource: response.headers.get('X-Question-Source') || 'question-bank',
    };
};
