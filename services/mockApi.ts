import { Attempts, User } from '../types';

// Real API client (formerly mockApi). Auth is server-side: the session lives
// in an HttpOnly cookie set by /api/auth — no token is stored in JS, so XSS
// cannot steal it, and the client can never choose its own role.
async function authPost(body: Record<string, unknown>): Promise<User> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Authentication failed');
  return data.user as User;
}

export interface AuthStatus {
  configured: boolean;
  hasAdmin: boolean;
  user: User | null;
}

export const mockApi = {
  authStatus: async (): Promise<AuthStatus> => {
    try {
      const res = await fetch('/api/auth?action=me');
      // Only an explicit server configured:false hides sign-in;
      // transient errors still show the form (login reports its own error).
      if (!res.ok) return { configured: true, hasAdmin: true, user: null };
      return await res.json();
    } catch {
      return { configured: true, hasAdmin: true, user: null };
    }
  },

  login: (email: string, password: string) =>
    authPost({ action: 'login', email, password }),

  register: (name: string, email: string, password: string,
             profile?: { phone?: string; linkedinUrl?: string;
                         socialProfiles?: string; talentPoolOptIn?: boolean; reminderOptIn?: boolean }) =>
    authPost({ action: 'register', name, email, password, ...(profile || {}) }),

  // First-run only: creates the admin account with the server setup code.
  bootstrapAdmin: (name: string, email: string, password: string, setupCode: string) =>
    authPost({ action: 'bootstrap', name, email, password, setupCode }),

  verifyEmail: async (token: string): Promise<void> => {
    const res = await fetch('/api/auth', { method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify-email', token }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Verification failed');
  },

  resendVerification: async (): Promise<void> => {
    const res = await fetch('/api/auth', { method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'resend-verification' }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Could not resend');
  },

  forgotPassword: async (email: string): Promise<string> => {
    const res = await fetch('/api/auth', { method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'forgot-password', email }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Please try again later');
    return data.message || 'If an account exists for this email, a password reset link has been sent.';
  },

  resetPassword: async (token: string, password: string): Promise<void> => {
    const res = await fetch('/api/auth', { method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset-password', token, password }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Reset failed');
  },

  logout: async (): Promise<void> => {
    await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    }).catch(() => undefined);
  },

  fetchUserAttempts: async (): Promise<Attempts> => {
    try {
      const response = await fetch('/api/attempts');
      if (!response.ok) throw new Error('Failed to fetch attempts');
      return await response.json();
    } catch (error) {
      console.error('Error fetching user attempts:', error);
      return {};
    }
  },

  saveUserAttempt: async (examId: string, type: 'practice' | 'paid'): Promise<void> => {
    try {
      const response = await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId, type }),
      });
      if (!response.ok) throw new Error('Failed to save attempt');
    } catch (error) {
      console.error('Error saving attempt:', error);
    }
  },
};
