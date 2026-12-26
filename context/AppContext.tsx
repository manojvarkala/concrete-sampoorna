import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { User, ExamConfig, Attempts, ExamResult } from '../types';
import { mockApi } from '../services/mockApi';
import { CONCRETE_EXAMS } from '../data/concreteSubjects';

interface AppState {
  user: User | null;
  exams: ExamConfig[];
  attempts: Attempts;
  lastResult: ExamResult | null;
  isLoading: boolean;
}

type Action =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'SET_EXAMS'; payload: ExamConfig[] }
  | { type: 'SET_ATTEMPTS'; payload: Attempts }
  | { type: 'INCREMENT_ATTEMPT'; payload: { examId: string; type: 'practice' | 'paid' } }
  | { type: 'UPDATE_EXAM_CONFIG'; payload: ExamConfig }
  | { type: 'SET_LAST_RESULT'; payload: ExamResult | null }
  | { type: 'SET_LOADING'; payload: boolean };


const initialState: AppState = {
  user: null,
  exams: [],
  attempts: {},
  lastResult: null,
  isLoading: true,
};

const AppReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, user: action.payload };
    case 'LOGOUT':
      return { ...initialState, isLoading: false, exams: state.exams }; // Keep exams on logout
    case 'SET_EXAMS':
      return { ...state, exams: action.payload, isLoading: false };
    case 'SET_ATTEMPTS':
      return { ...state, attempts: action.payload };
    case 'INCREMENT_ATTEMPT': {
      const { examId, type } = action.payload;
      const key = `${examId}_${type}`;
      const newAttempts = { ...state.attempts, [key]: (state.attempts[key] || 0) + 1 };
      return { ...state, attempts: newAttempts };
    }
    case 'UPDATE_EXAM_CONFIG': {
        const updatedExams = state.exams.map(exam => 
            exam.id === action.payload.id ? action.payload : exam
        );
        return { ...state, exams: updatedExams };
    }
    case 'SET_LAST_RESULT':
        return { ...state, lastResult: action.payload };
    case 'SET_LOADING':
        return { ...state, isLoading: action.payload };
    default:
      return state;
  }
};

interface AppContextType extends AppState {
  dispatch: React.Dispatch<Action>;
  login: (type: 'free' | 'premium' | 'admin') => Promise<void>;
  logout: () => void;
  updateExam: (config: ExamConfig) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(AppReducer, initialState);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const res = await fetch('/api/exams');
        if (!res.ok) throw new Error('Failed to fetch exams');
        const data = await res.json();
        // Fall back to the built-in Concrete QA/QC catalogue if DB is empty.
        dispatch({ type: 'SET_EXAMS', payload: Array.isArray(data) && data.length ? data : CONCRETE_EXAMS });
      } catch (error) {
        console.error("Error fetching exams, using built-in catalogue:", error);
        dispatch({ type: 'SET_EXAMS', payload: CONCRETE_EXAMS });
      }
    };
    fetchExams();
  }, []);

  const login = async (type: 'free' | 'premium' | 'admin') => {
    const user = await mockApi.login(type);
    dispatch({ type: 'LOGIN', payload: user });
    const attempts = await mockApi.fetchUserAttempts(user.id);
    dispatch({ type: 'SET_ATTEMPTS', payload: attempts });
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
  };
  
  const updateExam = async (config: ExamConfig) => {
    // Optimistic update
    dispatch({ type: 'UPDATE_EXAM_CONFIG', payload: config });
    try {
      const response = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      if (!response.ok) {
        throw new Error('Failed to save exam config');
      }
    } catch (error) {
      console.error("Failed to update exam:", error);
      // TODO: Handle rollback on failure
    }
  };

  return (
    <AppContext.Provider value={{ ...state, dispatch, login, logout, updateExam }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};