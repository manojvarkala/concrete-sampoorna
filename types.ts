
export interface User {
  id: number;
  name: string;
  type: 'free' | 'premium' | 'admin';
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
}

export interface ExamResult {
  examId: string;
  examTitle: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  passingScore: number;
  passed: boolean;
  date: string;
}

export type AttemptType = 'practice' | 'paid';

export interface Attempts {
  [key: string]: number; // key format: `${examId}_${AttemptType}`
}
