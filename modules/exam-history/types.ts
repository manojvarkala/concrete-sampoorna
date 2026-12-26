// MODULE: exam-history — one detailed record per completed attempt.
// Distinct from the user_attempts counter (limits) and from the transient
// ExamResult in types.ts (last result, in-memory only).
import type { AttemptType } from '../../types';
import type { StandardsTrack } from '../../data/standards';

export interface ExamResultRecord {
  id: string;
  userId: string;
  examId: string;
  examTitle: string | null;
  attemptType: AttemptType;
  standardsTrack: StandardsTrack;
  score: number; // percentage 0-100
  totalQuestions: number;
  correctAnswers: number;
  passingScore: number;
  passed: boolean;
  durationSeconds: number | null;
  questionSource: 'gemini' | 'question-bank' | 'sample' | string;
  startedAt: string | null;
  completedAt: string;
}

export interface ExamResultInput {
  examId: string;
  attemptType: AttemptType;
  standardsTrack?: StandardsTrack;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  passingScore: number;
  durationSeconds?: number;
  questionSource?: string;
  answers?: unknown;
}
