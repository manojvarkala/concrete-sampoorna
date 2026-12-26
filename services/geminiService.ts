import { Question } from '../types';
import { sampleQuestionsFor } from '../data/concreteSubjects';
import { StandardsTrack, questionMatchesTrack } from '../data/standards';
import { shuffleQuestions } from '../lib/shuffleQuestions';

// Offline fallback: real sample questions from the Concrete QA/QC bank
// (data/concreteSubjects.ts) instead of placeholder mock questions.
const generateMockQuestions = (topic: string, count: number, track: StandardsTrack): Question[] =>
    sampleQuestionsFor(topic, count, track);

/** Drop malformed/duplicate rows so a paper never repeats a question. */
const cleanQuestions = (rows: Question[], track: StandardsTrack): Question[] => {
    const seen = new Set<string>();
    return rows.filter((q) => {
        if (!q?.question || !Array.isArray(q.options) || q.options.length !== 4 ||
            !Number.isInteger(q.correctAnswer) ||
            q.correctAnswer < 0 || q.correctAnswer > 3) return false;
        if (!questionMatchesTrack(q.standards, track)) return false;
        const key = q.question.trim().toLowerCase().replace(/\s+/g, ' ');
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
};

export const generateQuestions = async (
    examId: string, topic: string, count: number, track: StandardsTrack = 'both',
): Promise<Question[]> => {
    try {
        const response = await fetch(`/api/questions?examId=${encodeURIComponent(examId)}&standards=${track}`);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'API returned an error');
        }

        const parsedQuestions = await response.json();

        // Basic validation
        if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
            throw new Error("API returned an invalid or empty array of questions.");
        }

        // Client-side guard as well: never show out-of-track questions.
        // Shuffle here too (balanced correct-answer positions) so the
        // paper is unpredictable even if an older API/cache served it
        // in bank order with the answer always in the same slot.
        const cleaned = cleanQuestions(parsedQuestions as Question[], track);
        if (!cleaned.length) throw new Error("API returned no usable questions.");
        return shuffleQuestions(cleaned.slice(0, Math.max(1, count)));

    } catch (error) {
        console.error("Error generating questions from API:", error);
        console.log("Falling back to mock questions due to API error.");
        return shuffleQuestions(cleanQuestions(generateMockQuestions(topic, count, track), track));
    }
};
