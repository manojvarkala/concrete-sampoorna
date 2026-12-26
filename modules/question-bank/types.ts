import type { QuestionStandards } from '../../data/standards';

// MODULE: question-bank — matches the CSV template (15 columns):
// id, exam_id, subject, topic, difficulty, standards, question, option_a..d,
// correct_answer (0-3), explanation, reference, status.
// Only status='approved' rows may be served; Gemini stays as fallback.
export interface QuestionBankItem {
  id: string;
  externalId: string | null; // CSV id, for re-import upserts
  examId: string | null;
  subject: string;
  topic: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  standards: QuestionStandards;
  question: string;
  options: string[]; // exactly 4
  correctAnswer: number; // 0-indexed
  explanation: string | null;
  reference: string | null;
  status: 'draft' | 'review' | 'approved' | 'retired';
}
