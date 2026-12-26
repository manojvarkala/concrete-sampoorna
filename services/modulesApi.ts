// Client for the additive modules (profile / exam-history / certificates
// / payments). Kept separate from mockApi (auth+attempts) so existing
// flows are untouched. Every call degrades gracefully before the DB /
// schema is set up: callers get null/[] instead of a crash.
import type { UserProfile, UserProfileInput } from '../modules/profile/types';
import type { ExamResultRecord, ExamResultInput } from '../modules/exam-history/types';
import type { CertificateRecord } from '../modules/certificates/types';
import type { PaymentsStatus } from '../modules/payments/types';
import type { User } from '../types';

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const modulesApi = {
  fetchProfile: () =>
    getJson<{ user: User; profile: UserProfile }>('/api/profile'),

  saveProfile: async (input: UserProfileInput): Promise<UserProfile> => {
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Could not save profile');
    return data.profile as UserProfile;
  },

  fetchResults: async (): Promise<ExamResultRecord[]> =>
    (await getJson<{ results: ExamResultRecord[] }>('/api/results'))?.results ?? [],

  /** Fire-and-forget history record; never blocks the results screen. */
  recordResult: async (input: ExamResultInput): Promise<ExamResultRecord | null> => {
    try {
      const res = await fetch('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) return null;
      return (await res.json()).result as ExamResultRecord;
    } catch {
      return null;
    }
  },

  fetchCertificates: async (): Promise<CertificateRecord[]> =>
    (await getJson<{ certificates: CertificateRecord[] }>('/api/certificates'))?.certificates ?? [],

  issueCertificate: async (resultId: string): Promise<CertificateRecord | null> => {
    try {
      const res = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resultId }),
      });
      if (!res.ok) return null;
      return (await res.json()).certificate as CertificateRecord;
    } catch {
      return null;
    }
  },

  fetchPaymentsStatus: () => getJson<PaymentsStatus>('/api/payments'),
};
