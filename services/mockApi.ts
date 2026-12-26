import { User, Attempts } from '../types';

// The login functionality remains mocked as we don't have a full auth system.
const MOCK_USERS: { [key: string]: User } = {
    free: { id: 1, name: 'Free User', type: 'free' },
    premium: { id: 2, name: 'Premium User', type: 'premium' },
    admin: { id: 3, name: 'Admin', type: 'admin' },
};

const FAKE_DELAY = 200;

export const mockApi = {
  login: (type: 'free' | 'premium' | 'admin'): Promise<User> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(MOCK_USERS[type]);
      }, FAKE_DELAY);
    });
  },

  fetchUserAttempts: async (userId: number): Promise<Attempts> => {
    try {
      const response = await fetch(`/api/attempts?userId=${userId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch attempts');
      }
      return await response.json();
    } catch (error) {
      console.error("Error fetching user attempts:", error);
      return {};
    }
  },

  saveUserAttempt: async (userId: number, examId: string, type: 'practice' | 'paid'): Promise<void> => {
     try {
       const response = await fetch('/api/attempts', {
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
         },
         body: JSON.stringify({ userId, examId, type }),
       });
       if (!response.ok) {
         throw new Error('Failed to save attempt');
       }
     } catch (error) {
       console.error(`Error saving attempt for user ${userId}:`, error);
     }
  }
};