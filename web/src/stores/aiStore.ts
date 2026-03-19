import { create } from 'zustand';
import { api } from '@/services/api';
import { useDocumentStore } from '@/stores/documentStore';

export interface AIChatMessage {
  id: string;
  role: 'assistant' | 'user' | 'system';
  content: string;
  timestamp: string;
  noteId?: string;
  actionable?: boolean;
  actionType?: string;
  actionLabel?: string;
}

export type AIMode = 'OBSERVER' | 'ADVISOR' | 'COLLABORATOR' | 'COWRITER';

interface AIState {
  messages: AIChatMessage[];
  isStreaming: boolean;
  aiMode: AIMode;
  sendMessage: (message: string) => Promise<void>;
  setAIMode: (mode: AIMode) => void;
  clearMessages: () => void;
}

export const useAIStore = create<AIState>((set, get) => ({
  messages: [],
  isStreaming: false,
  aiMode: 'OBSERVER',

  sendMessage: async (message: string) => {
    const documentId = useDocumentStore.getState().activeDocument?.id;
    if (!documentId) return;

    const userMsg: AIChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };

    set((s) => ({ messages: [...s.messages, userMsg] }));
    set({ isStreaming: true });

    try {
      const chatHistory = get().messages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await api.ai.chat({ documentId, message, chatHistory });

      const reply = (res.data as { reply: string } | undefined)?.reply ?? 'No response';
      const aiMsg: AIChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: reply,
        timestamp: new Date().toISOString(),
      };

      set((s) => ({ messages: [...s.messages, aiMsg] }));
    } catch {
      const errMsg: AIChatMessage = {
        id: crypto.randomUUID(),
        role: 'system',
        content: 'Failed to get a response. Please try again.',
        timestamp: new Date().toISOString(),
      };
      set((s) => ({ messages: [...s.messages, errMsg] }));
    } finally {
      set({ isStreaming: false });
    }
  },

  setAIMode: (mode: AIMode) => set({ aiMode: mode }),

  clearMessages: () => set({ messages: [] }),
}));
