// MODULE: profile — descriptive user fields (identity/auth stays in users).
export interface UserProfile {
  userId: string;
  phone: string | null;
  country: string | null;
  city: string | null;
  company: string | null;
  jobTitle: string | null;
  qualification: string | null;
  yearsExperience: number | null;
  linkedinUrl: string | null;
  avatarUrl: string | null;
  locale: string;
  timezone: string | null;
  marketingOptIn: boolean;
  /** Future fields land here first; promote to columns when they stabilise. */
  metadata: Record<string, unknown>;
  createdAt: string | null;
  updatedAt: string | null;
}

export type UserProfileInput = Partial<
  Omit<UserProfile, 'userId' | 'createdAt' | 'updatedAt'>
>;
