import { create } from 'zustand';
import { TestStep, StoredTestSession } from '../types';
import { storage } from '../utils/storage';

interface RecordingState {
  // Recording state
  isRecording: boolean;
  steps: TestStep[];
  
  // Session state
  sessions: StoredTestSession[];
  selectedSession: StoredTestSession | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setRecording: (isRecording: boolean) => void;
  addStep: (step: TestStep) => void;
  setSteps: (steps: TestStep[]) => void;
  clearSteps: () => void;
  
  // Session actions
  loadSessions: () => Promise<void>;
  saveSession: (name: string, url: string) => Promise<void>;
  updateSession: (session: StoredTestSession) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  selectSession: (session: StoredTestSession | null) => void;
  
  // Utility actions
  setError: (error: string | null) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useRecordingStore = create<RecordingState>((set, get) => ({
  // Initial state
  isRecording: false,
  steps: [],
  sessions: [],
  selectedSession: null,
  isLoading: false,
  error: null,

  // Recording actions
  setRecording: (isRecording) => set({ isRecording }),
  
  addStep: (step) => set((state) => ({ 
    steps: [...state.steps, step] 
  })),
  
  setSteps: (steps) => set({ steps }),
  
  clearSteps: () => set({ steps: [] }),

  // Session actions
  loadSessions: async () => {
    set({ isLoading: true, error: null });
    try {
      await storage.init();
      const sessions = await storage.getAllSessions();
      set({ 
        sessions: sessions.sort((a: StoredTestSession, b: StoredTestSession) => b.createdAt - a.createdAt),
        isLoading: false 
      });
    } catch (error) {
      console.error('Failed to load sessions:', error);
      set({ 
        error: 'Failed to load sessions. Please try again.',
        isLoading: false 
      });
    }
  },

  saveSession: async (name, url) => {
    const { steps } = get();
    
    if (steps.length === 0) {
      set({ error: 'No steps to save' });
      throw new Error('No steps to save');
    }

    set({ isLoading: true, error: null });
    
    try {
      await storage.init();
      
      const session: StoredTestSession = {
        id: `session-${Date.now()}`,
        name,
        url,
        steps,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await storage.saveSession(session);
      
      // Reload sessions and clear steps
      await get().loadSessions();
      set({ steps: [], isLoading: false });
      
      // Clear chrome.storage.local
      await chrome.storage.local.remove('testSteps');
    } catch (error) {
      console.error('Failed to save session:', error);
      set({ 
        error: 'Failed to save session. Please try again.',
        isLoading: false 
      });
      throw error;
    }
  },

  updateSession: async (session) => {
    set({ isLoading: true, error: null });
    
    try {
      await storage.init();
      await storage.updateSession(session.id, { 
        name: session.name,
        url: session.url,
        steps: session.steps
      });
      
      const updatedSession = {
        ...session,
        updatedAt: Date.now(),
      };
      
      // Update sessions list
      set((state) => ({
        sessions: state.sessions.map(s => 
          s.id === updatedSession.id ? updatedSession : s
        ),
        selectedSession: state.selectedSession?.id === updatedSession.id 
          ? updatedSession 
          : state.selectedSession,
        isLoading: false
      }));
    } catch (error) {
      console.error('Failed to update session:', error);
      set({ 
        error: 'Failed to update session. Please try again.',
        isLoading: false 
      });
      throw error;
    }
  },

  deleteSession: async (id) => {
    set({ isLoading: true, error: null });
    
    try {
      await storage.init();
      await storage.deleteSession(id);
      
      set((state) => ({
        sessions: state.sessions.filter(s => s.id !== id),
        selectedSession: state.selectedSession?.id === id ? null : state.selectedSession,
        isLoading: false
      }));
    } catch (error) {
      console.error('Failed to delete session:', error);
      set({ 
        error: 'Failed to delete session. Please try again.',
        isLoading: false 
      });
      throw error;
    }
  },

  selectSession: (session) => set({ selectedSession: session }),

  // Utility actions
  setError: (error) => set({ error }),
  setLoading: (isLoading) => set({ isLoading }),
}));

