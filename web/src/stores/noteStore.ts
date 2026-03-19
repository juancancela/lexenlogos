import { create } from 'zustand';
import { api } from '@/services/api';

export interface DocumentNote {
  id: string;
  documentId: string;
  content: string;
  status: 'ACTIVE' | 'RESOLVED' | 'HIDDEN';
  anchorFrom: number;
  anchorTo: number;
  anchorText: string;
  color: string;
  source: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

interface NoteState {
  notes: DocumentNote[];
  showHidden: boolean;
  hoveredLabelId: string | null;
  setHoveredLabelId: (id: string | null) => void;
  fetchNotes: (documentId: string) => Promise<void>;
  createNote: (documentId: string, data: Partial<DocumentNote>) => Promise<DocumentNote | null>;
  updateNote: (noteId: string, data: Partial<Pick<DocumentNote, 'status' | 'content' | 'metadata'>>) => Promise<void>;
  updateNoteStatus: (noteId: string, status: 'ACTIVE' | 'RESOLVED' | 'HIDDEN') => Promise<void>;
  deleteNote: (noteId: string) => Promise<void>;
  toggleShowHidden: () => void;
}

export const useNoteStore = create<NoteState>((set) => ({
  notes: [],
  showHidden: false,
  hoveredLabelId: null,
  setHoveredLabelId: (id) => set({ hoveredLabelId: id }),

  fetchNotes: async (documentId: string) => {
    try {
      const res = await api.notes.list(documentId);
      set({ notes: (res.data as DocumentNote[] | undefined) ?? [] });
    } catch {
      set({ notes: [] });
    }
  },

  createNote: async (documentId: string, data: Partial<DocumentNote>): Promise<DocumentNote | null> => {
    try {
      const res = await api.notes.create(documentId, data as Record<string, unknown>);
      const note = res.data as DocumentNote;
      if (note) {
        set((s) => ({ notes: [...s.notes, note] }));
        return note;
      }
      return null;
    } catch {
      return null;
    }
  },

  updateNote: async (noteId: string, data: Partial<Pick<DocumentNote, 'status' | 'content' | 'metadata'>>) => {
    set((s) => ({
      notes: s.notes.map((n) => (n.id === noteId ? { ...n, ...data } : n)),
    }));
    try {
      const res = await api.notes.update(noteId, data as Record<string, unknown>);
      const updated = res.data as DocumentNote;
      if (updated) {
        set((s) => ({
          notes: s.notes.map((n) => (n.id === noteId ? { ...n, ...updated } : n)),
        }));
      }
    } catch {
      /* swallow */
    }
  },

  updateNoteStatus: async (noteId: string, status: 'ACTIVE' | 'RESOLVED' | 'HIDDEN') => {
    try {
      await api.notes.updateStatus(noteId, status);
      set((s) => ({
        notes: s.notes.map((n) => (n.id === noteId ? { ...n, status } : n)),
      }));
    } catch {
      /* swallow */
    }
  },

  deleteNote: async (noteId: string) => {
    try {
      await api.notes.delete(noteId);
      set((s) => ({ notes: s.notes.filter((n) => n.id !== noteId) }));
    } catch {
      /* swallow */
    }
  },

  toggleShowHidden: () => set((s) => ({ showHidden: !s.showHidden })),
}));
