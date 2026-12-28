import type { StandardsTrack } from '../../data/standards';

// MODULE: profile — descriptive user fields (identity/auth stays in users).
export interface UserProfile {
  userId: string;
  phone: string | null;
  country: string | null; // residence country
  nationality: string | null; // nationality / origin
  city: string | null;
  company: string | null;
  jobTitle: string | null;
  qualification: string | null;
  yearsExperience: number | null;
  linkedinUrl: string | null;
  /** Other social profile links (optional, free text / one per line). */
  socialProfiles: string | null;
  /** Separate talent-pool opt-in; never bundled with registration. */
  talentPoolOptIn: boolean;
  avatarUrl: string | null;
  locale: string;
  timezone: string | null;
  marketingOptIn: boolean;
  /** Default exam standards track; overridable per exam. */
  standardsTrack: StandardsTrack;
  standardsTrackConfirmed: boolean;
  /** Future fields land here first; promote to columns when they stabilise. */
  metadata: Record<string, unknown>;
  createdAt: string | null;
  updatedAt: string | null;
}

export type UserProfileInput = Partial<
  Omit<UserProfile, 'userId' | 'createdAt' | 'updatedAt'>
>;
