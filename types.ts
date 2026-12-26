
import type { QuestionStandards, StandardsTrack } from './data/standards';

export interface User {
  id: string; // UUID from the users table
  email: string;
  name: string;
  type: 'free' | 'premium' | 'admin'; // role, assigned server-side only
}

export interface ExamConfig {
  id: string;
  title: string;
  topic: string;
  duration: number; // in minutes
  totalQuestions: number;
  passingScore: number; // percentage
}

export interface Question {
  question: string;
  options: string[];
  correctAnswer: number; // 0-indexed
  /** indian | international | both (common). Missing = both. */
  standards?: QuestionStandards;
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
}

export type AttemptType = 'practice' | 'paid';

export interface Attempts {
  [key: string]: number; // key format: `${examId}_${AttemptType}`
}
