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

  /**
   * Issue (or fetch the already-issued) certificate for a saved result.
   * Idempotent per result server-side. Unlike the other calls here this
   * THROWS on failure with the server's reason: callers must surface it
   * rather than print a certificate with an ID that was never issued.
   */
  issueCertificate: async (resultId: string): Promise<CertificateRecord> => {
    let res: Response;
    try {
      res = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resultId }),
      });
    } catch {
      throw new Error('Certificate issuance could not reach the server. Check your connection and try again.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.certificate)
      throw new Error(data.error || 'Certificate issuance failed. Please try again.');
    return data.certificate as CertificateRecord;
  },

  /** Start/resume a server-graded exam session (no answers in payload). */
  startExamSession: async (input: {
    examId: string; type: 'practice' | 'paid'; standards?: string;
  }) => {
    const res = await fetch('/api/exam-sessions', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'start', ...input }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Could not start the exam. Please try again later.');
    return data;
  },

  /** Submit answers for server-side grading; returns {result, review?}. */
  submitExamSession: async (sessionId: string, answers: (number | null)[]) => {
    const res = await fetch('/api/exam-sessions', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'submit', sessionId, answers }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.result)
      throw new Error(data.error || 'Could not submit the exam. Please try again.');
    return data;
  },

  fetchPaymentsStatus: () => getJson<PaymentsStatus>('/api/payments'),
};
