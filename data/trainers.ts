import type { StandardsTrack } from './standards';

/**
 * Trainers module — single source of truth for trainer profiles.
 *
 * To add a trainer today: append one entry to TRAINERS below (unique
 * `slug`, `isActive: true`, next `sortOrder`). The Trainers page renders
 * every active entry automatically — no page/home-page edits needed.
 *
 * Admin-ready: schema.sql has a matching `trainers` table (+ assignment
 * joins). When an admin UI/API is built, it will read/write that table and
 * this file becomes the seed/fallback, with the same field names.
 */
export interface Trainer {
  /** Stable public id used in URLs/assignments; never reuse. */
  slug: string;
  name: string;
  title: string;
  role: string;
  qualifications?: string;
  bio?: string;
  /** Subject titles from data/concreteSubjects.ts this trainer covers. */
  subjects: string[];
  /** Standards tracks this trainer teaches/examines. */
  standardsTracks: StandardsTrack[];
  location?: string;
  yearsExperience?: number;
  avatarUrl?: string;
  linkedinUrl?: string;
  isFounder?: boolean;
  /** Inactive trainers stay in data/DB but are hidden from the public page. */
  isActive: boolean;
  sortOrder: number;
}

export const TRAINERS: Trainer[] = [
  {
    slug: 'manoj-balakrishnan',
    name: 'Manoj Balakrishnan',
    title: 'Founder, Concrete Sampoorna',
    role: 'QA/QC Manager | Concrete Technologist',
    qualifications: 'M.Sc. Marine Geology — CUSAT (Cochin University of Science and Technology); M.Phil. Marine Geology — Mangalore University',
    bio: '20+ years in concrete QA/QC — ready-mix, precast, marine and cement.',
    subjects: [
      'Mix Design',
      'Concrete Testing',
      'Ready-Mix QC',
      'Precast / Prestressed',
      'Durability & Marine',
      'Materials',
      'ISO / NCR',
      'Site QC',
    ],
    standardsTracks: ['indian', 'international', 'both'],
    location: 'Abu Dhabi, UAE',
    yearsExperience: 20,
    isFounder: true,
    isActive: true,
    sortOrder: 1,
  },
  // Add future trainers here — one object each. Example shape only:
  // {
  //   slug: 'jane-doe', name: 'Jane Doe', title: 'Trainer, Concrete Sampoorna',
  //   role: 'Ready-Mix QC Specialist', qualifications: '…', bio: '…',
  //   subjects: ['Ready-Mix QC'], standardsTracks: ['international'],
  //   isActive: true, sortOrder: 2,
  // },
];

/** Public list: active trainers in display order. */
export const activeTrainers = (): Trainer[] =>
  TRAINERS.filter((t) => t.isActive).sort((a, b) => a.sortOrder - b.sortOrder);

export const trainerBySlug = (slug: string): Trainer | undefined =>
  TRAINERS.find((t) => t.slug === slug);

export const trainersForSubject = (subject: string): Trainer[] =>
  activeTrainers().filter((t) => t.subjects.includes(subject));
