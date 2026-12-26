// MODULE: trainers — trainer profiles shown on /trainers.
// Data lives in data/trainers.ts today (append an entry to add a trainer);
// schema.sql `trainers` + assignment joins are the admin-ready store for a
// future admin UI/API with the same fields. Home page carries no trainer
// details by design.
export type { Trainer } from '../../data/trainers';
export { TRAINERS, activeTrainers, trainerBySlug, trainersForSubject } from '../../data/trainers';

/** Row shape of the `trainers` table (admin API, when built). */
export interface TrainerRecord {
  id: string;
  slug: string;
  userId: string | null; // optional link to a login account
  name: string;
  title: string;
  role: string;
  qualifications: string | null;
  bio: string | null;
  subjects: string[];
  standardsTracks: string[];
  location: string | null;
  yearsExperience: number | null;
  avatarUrl: string | null;
  linkedinUrl: string | null;
  isFounder: boolean;
  isActive: boolean;
  sortOrder: number;
  metadata: Record<string, unknown>;
  createdAt: string | null;
  updatedAt: string | null;
}
