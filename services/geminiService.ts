import { Question } from '../types';
import { sampleQuestionsFor } from '../data/concreteSubjects';

// Offline fallback: real sample questions from the Concrete QA/QC bank
// (data/concreteSubjects.ts) instead of placeholder mock questions.
const generateMockQuestions = (topic: string, count: number): Question[] =>
    sampleQuestionsFor(topic, count);

export const generateQuestions = async (examId: string, topic: string, count: number): Promise<Question[]> => {
    try {
        const response = await fetch(`/api/questions?examId=${encodeURIComponent(examId)}`);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'API returned an error');
        }
        
        const parsedQuestions = await response.json();

        // Basic validation
        if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
            throw new Error("API returned an invalid or empty array of questions.");
        }
        
        return parsedQuestions;

    } catch (error) {
        console.error("Error generating questions from API:", error);
        console.log("Falling back to mock questions due to API error.");
        return generateMockQuestions(topic, count);
    }
};