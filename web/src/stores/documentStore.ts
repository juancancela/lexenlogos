import { create } from 'zustand';
import type { DocumentSummary, DocumentFull } from '@lexenlogos/shared';
import { api } from '@/services/api';

interface DocumentState {
  documents: DocumentSummary[];
  activeDocument: DocumentFull | null;
  isLoading: boolean;
  isSaving: boolean;
  lastSavedAt: string | null;

  fetchDocuments: () => Promise<void>;
  openDocument: (id: string) => Promise<void>;
  createDocument: (title?: string, docType?: string) => Promise<string>;
  updateContent: (content: string) => Promise<void>;
  updateTitle: (title: string) => Promise<void>;
  saveVersion: (commitMessage?: string) => Promise<void>;
  archiveDocument: (id: string) => Promise<void>;
  closeDocument: () => void;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: [],
  activeDocument: null,
  isLoading: false,
  isSaving: false,
  lastSavedAt: null,

  fetchDocuments: async () => {
    set({ isLoading: true });
    try {
      const res = await api.documents.list();
      set({ documents: res.data ?? [] });
    } finally {
      set({ isLoading: false });
    }
  },

  openDocument: async (id) => {
    set({ isLoading: true });
    try {
      const res = await api.documents.get(id);
      set({ activeDocument: res.data ?? null });
    } finally {
      set({ isLoading: false });
    }
  },

  createDocument: async (title, docType) => {
    const res = await api.documents.create({
      title: title || 'Untitled',
      docType: (docType as any) || 'NOTE',
    });
    const doc = res.data!;
    const docs = get().documents;
    set({ documents: [{ ...doc }, ...docs], activeDocument: doc });
    return doc.id;
  },

  updateContent: async (content) => {
    const doc = get().activeDocument;
    if (!doc) return;
    set({ isSaving: true });
    try {
      const res = await api.documents.update(doc.id, { currentContent: content });
      if (res.data) {
        set({
          activeDocument: res.data,
          lastSavedAt: new Date().toISOString(),
          documents: get().documents.map((d) =>
            d.id === doc.id ? { ...d, wordCount: res.data!.wordCount, updatedAt: res.data!.updatedAt } : d,
          ),
        });
      }
    } finally {
      set({ isSaving: false });
    }
  },

  updateTitle: async (title) => {
    const doc = get().activeDocument;
    if (!doc) return;
    const res = await api.documents.update(doc.id, { title });
    if (res.data) {
      set({
        activeDocument: res.data,
        documents: get().documents.map((d) =>
          d.id === doc.id ? { ...d, title: res.data!.title } : d,
        ),
      });
    }
  },

  saveVersion: async (commitMessage) => {
    const doc = get().activeDocument;
    if (!doc || !doc.currentContent) return;
    await api.versions.create(doc.id, {
      content: doc.currentContent,
      commitMessage,
    });
    set({ lastSavedAt: new Date().toISOString() });
  },

  archiveDocument: async (id) => {
    await api.documents.delete(id);
    const { activeDocument } = get();
    set({
      documents: get().documents.filter((d) => d.id !== id),
      activeDocument: activeDocument?.id === id ? null : activeDocument,
    });
  },

  closeDocument: () => set({ activeDocument: null }),
}));
