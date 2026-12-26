// MODULE: courses (placeholder) — schema exists, no API/UI yet.
// Switch on when lesson content exists; exams link via metadata.
export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string;
  level: string;
  isActive: boolean;
  sortOrder: number;
}
export interface CourseModule { id: string; courseId: string; title: string; sortOrder: number }
export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  kind: 'text' | 'video' | 'pdf' | 'quiz' | 'link';
  body: string | null;
  mediaUrl: string | null;
  durationMinutes: number | null;
  sortOrder: number;
}
export interface Enrollment {
  userId: string;
  courseId: string;
  status: 'active' | 'completed' | 'dropped' | 'expired';
  enrolledAt: string;
  completedAt: string | null;
}
