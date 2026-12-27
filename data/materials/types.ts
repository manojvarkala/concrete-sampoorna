// Training course materials — one file per subject in this folder.
// Content is original study guidance. Standards are cited by number/title
// only; no standards text is reproduced. Candidates follow their chosen
// standards track (data/standards.ts): indian / international / both.

export interface Formula {
  name: string;
  formula: string;
  notes: string;
}

export interface StudyNoteTopic {
  /** Must match a topic title in data/syllabus.ts for this subject. */
  topic: string;
  keyPoints: string[];
}

export interface StandardsReferences {
  /** IS codes — served to Indian + Both tracks. */
  indian: string[];
  /** BS EN / ASTM / ISO — served to International + Both tracks. */
  international: string[];
  /** Guidance that applies under every track. */
  common: string[];
}

export interface VideoLessonPlan {
  title: string;
  /** Syllabus topic this lesson teaches / the practice exam then tests. */
  topic: string;
  durationMinutes: number;
  kind: 'video';
  status: 'planned' | 'recorded' | 'published';
  /** Free preview lesson (first lesson of each course) vs enrolled-only. */
  freePreview: boolean;
}

export interface VideoCoursePlan {
  slug: string;
  title: string;
  /** Lessons in teaching order; practice exam follows each module. */
  lessons: VideoLessonPlan[];
  totalMinutes: number;
}

export interface SubjectMaterial {
  code: string; // syllabus code: MD/CT/RM/PP/DM/MT/IN/SQ
  subject: string; // must match data/syllabus.ts subject
  slug: string;
  overview: string;
  learningOutcomes: string[];
  studyNotes: StudyNoteTopic[]; // one entry per syllabus topic (10)
  keyFormulas: Formula[];
  standards: StandardsReferences;
  commonMistakes: string[];
  revisionChecklist: string[];
  videoCourse: VideoCoursePlan;
}
