
import type { QuestionStandards, StandardsTrack } from './data/standards';

export interface User {
  id: string; // UUID from the users table
  email: string;
  name: string;
  type: 'free' | 'premium' | 'admin'; // role, assigned server-side only
  emailVerified?: boolean;
}

export interface ExamConfig {
  id: string;
  title: string;
  topic: string;
  duration: number; // in minutes
  totalQuestions: number;
  passingScore: number; // percentage
  approvedQuestions?: number | null; // primary + shared approved coverage
}

export interface Question {
  /** question_bank row id, when served by the API. */
  id?: string;
  question: string;
  options: string[];
  /**
   * 0-indexed correct option. Present only in admin/review payloads —
   * exam papers from /api/exam-sessions deliberately omit it; grading
   * is server-side.
   */
  correctAnswer?: number;
  /** indian | international | both (common). Missing = both. */
  standards?: QuestionStandards;
}

export interface ExamReviewItem {
  question: string;
  options: string[];
  selectedOption: number | null;
  correctOption: number;
  isCorrect: boolean;
  explanation: string | null;
}

export interface ExamResult {
  examId: string;
  examTitle: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  passingScore: number;
  passed: boolean;
  attemptType: AttemptType;
  standardsTrack?: StandardsTrack;
  date: string;
  /** DB exam_results row id, filled in once the result save returns. */
  resultId?: string;
  /**
   * DB-issued certificate verification ID (certificates.verification_id),
   * filled in once issuance returns. The printed PDF must use this ID —
   * never a client-derived one — so employer verification can find it.
   */
  certificateVerificationId?: string;
  /** certificates.issued_at for the issued certificate, when known. */
  certificateIssuedAt?: string;
  /** Why certificate issuance failed, when it did (no ID was issued). */
  certificateError?: string;
  /** Practice-only per-question review from server grading. */
  review?: ExamReviewItem[];
}

export type AttemptType = 'practice' | 'paid';

export interface Attempts {
  [key: string]: number; // key format: `${examId}_${AttemptType}`
}
