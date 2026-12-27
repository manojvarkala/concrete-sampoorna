// Course materials for all 8 Concrete Sampoorna subjects.
// Each subject file: study-notes outline (one entry per syllabus topic),
// key formulas, Indian/International standards references, common
// mistakes, revision checklist, and the planned video-course lessons
// that will sit alongside the practice exams.
import type { SubjectMaterial } from './types';
import { mixDesignMaterial } from './mix-design';
import { concreteTestingMaterial } from './concrete-testing';
import { readyMixQcMaterial } from './ready-mix-qc';
import { precastPrestressedMaterial } from './precast-prestressed';
import { durabilityMarineMaterial } from './durability-marine';
import { materialsMaterial } from './materials';
import { isoNcrMaterial } from './iso-ncr';
import { siteQcMaterial } from './site-qc';

export * from './types';

export const SUBJECT_MATERIALS: SubjectMaterial[] = [
  mixDesignMaterial,
  concreteTestingMaterial,
  readyMixQcMaterial,
  precastPrestressedMaterial,
  durabilityMarineMaterial,
  materialsMaterial,
  isoNcrMaterial,
  siteQcMaterial,
];

export const materialBySubject = (subject: string) =>
  SUBJECT_MATERIALS.find((m) => m.subject.toLowerCase() === subject.trim().toLowerCase());

export const materialByCode = (code: string) =>
  SUBJECT_MATERIALS.find((m) => m.code === code.trim().toUpperCase());

export const materialBySlug = (slug: string) =>
  SUBJECT_MATERIALS.find((m) => m.slug === slug.trim().toLowerCase());

/** All planned video lessons across subjects (80 = 8 subjects × 10 topics). */
export const ALL_VIDEO_LESSONS = SUBJECT_MATERIALS.flatMap((m) =>
  m.videoCourse.lessons.map((lesson) => ({ subject: m.subject, code: m.code, ...lesson })),
);

export const TOTAL_VIDEO_MINUTES = SUBJECT_MATERIALS.reduce(
  (n, m) => n + m.videoCourse.totalMinutes, 0,
);
