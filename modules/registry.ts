// Module registry — the future-proofing contract (see docs/ARCHITECTURE.md).
//
// Every feature area is a module under modules/<name>/ with its own types
// and (when live) its own api/<name>.ts + page. Adding a feature means
// ADDING a module + additive schema + one registry entry here; existing
// modules, tables and routes are never rewritten to accommodate it.
//
// `status`: 'live' (in use) | 'ready' (built, awaiting data/config) |
// 'placeholder' (structure only) | 'planned' (roadmap only).
// Flipping a module on must never require changing another module.

export type ModuleStatus = 'live' | 'ready' | 'placeholder' | 'planned';

export interface ModuleDefinition {
  id: string;
  title: string;
  status: ModuleStatus;
  /** DB tables this module owns (additive in schema.sql). */
  tables: string[];
  /** API routes this module owns, if any. */
  api?: string[];
  /** Frontend routes this module owns, if any. */
  routes?: string[];
  notes?: string;
}

export const MODULES: ModuleDefinition[] = [
  {
    id: 'auth',
    title: 'Accounts & login (admin-first)',
    status: 'live',
    tables: ['users'],
    api: ['/api/auth', '/api/admin-users'],
    routes: ['/login', '/admin'],
    notes: 'Core. Roles free/premium/admin; premium granted by admin until payments go live.',
  },
  {
    id: 'exams',
    title: 'Exam catalogue & attempts',
    status: 'live',
    tables: ['exams', 'questions_cache', 'user_attempts'],
    api: ['/api/exams', '/api/questions', '/api/attempts'],
    routes: ['/dashboard', '/exam/:examId/:type', '/instructions'],
  },
  {
    id: 'profile',
    title: 'User profiles',
    status: 'ready',
    tables: ['user_profiles'],
    api: ['/api/profile'],
    routes: ['/profile'],
    notes: 'Descriptive fields only; identity stays in users. New fields go to metadata first.',
  },
  {
    id: 'exam-history',
    title: 'Exam results history',
    status: 'ready',
    tables: ['exam_results'],
    api: ['/api/results'],
    routes: ['/profile'],
    notes: 'Detailed record per attempt. user_attempts counter/limits unchanged. ' +
      'Server-side grading must replace client-reported scores before paid launch.',
  },
  {
    id: 'certificates',
    title: 'Certificates & verification',
    status: 'ready',
    tables: ['certificates'],
    api: ['/api/certificates'],
    routes: ['/certificate', '/profile'],
    notes: 'Issued from a passed exam_results row; public verify by verification_id. ' +
      'PDF prints the DB-issued ID + /#/verify?id= link (no QR library bundled).',
  },
  {
    id: 'payments',
    title: 'Payments & premium plans',
    status: 'placeholder',
    tables: ['plans', 'orders', 'payments', 'entitlements', 'webhook_events'],
    api: ['/api/payments'],
    routes: ['/profile'],
    notes: 'No provider wired. Checkout returns 501 until a provider + pricing are chosen. ' +
      'Entitlements become the source of premium; users.role stays as a synced cache.',
  },
  {
    id: 'courses',
    title: 'Courses & lessons (materials + planned video courses)',
    status: 'ready',
    tables: ['courses', 'course_modules', 'lessons', 'enrollments', 'lesson_progress'],
    notes: 'Course materials for all 8 subjects in data/materials/*.ts (study notes, ' +
      'formulas, IS/International standards refs, mistakes, revision checklist) with ' +
      '10 planned video lessons per subject. Lessons table has additive video columns ' +
      '(provider/thumbnail/transcript/free-preview/standards track). UI/API when videos record.',
  },
  {
    id: 'question-bank',
    title: 'Master question bank (syllabus, AI prompt, CSV bulk import)',
    status: 'ready',
    tables: ['question_bank'],
    api: ['/api/admin-question-bank'],
    routes: ['/admin'],
    notes: 'Syllabus in data/syllabus.ts (150/subject). Admin copies an AI prompt ' +
      '(syllabus included), bulk-uploads CSV; duplicates by id + question text are ' +
      'flagged. Only status=approved rows may be served; Gemini = fallback.',
  },
  {
    id: 'trainers',
    title: 'Trainers (profiles, subject assignments)',
    status: 'ready',
    tables: ['trainers', 'trainer_exams', 'trainer_courses'],
    routes: ['/trainers'],
    notes: 'Public page renders data/trainers.ts (append an entry to add a ' +
      'trainer). Schema tables mirror those fields for a future admin ' +
      'UI/API. Trainer details are not shown on the home page.',
  },
  {
    id: 'notifications',
    title: 'Notifications (in-app / email / WhatsApp)',
    status: 'planned',
    tables: ['notifications'],
    notes: 'Outbox table ready; needs an email/WhatsApp sender + templates.',
  },
  {
    id: 'analytics',
    title: 'Analytics & reporting',
    status: 'planned',
    tables: ['audit_log'],
    notes: 'Reads exam_results/certificates/orders; no writes to other modules.',
  },
];

export const moduleById = (id: string) => MODULES.find((m) => m.id === id);
export const isModuleLive = (id: string) => moduleById(id)?.status === 'live';
