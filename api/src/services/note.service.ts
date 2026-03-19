import { prisma } from '../lib/prisma.js';
import type { NoteStatus } from '@prisma/client';

export const noteService = {
  async listNotes(documentId: string) {
    return prisma.documentNote.findMany({
      where: { documentId },
      orderBy: { anchorFrom: 'asc' },
    });
  },

  async createNote(
    documentId: string,
    data: {
      content: string;
      anchorFrom?: number;
      anchorTo?: number;
      anchorText?: string;
      color?: string;
      source?: string;
      metadata?: Record<string, unknown>;
    },
  ) {
    return prisma.documentNote.create({
      data: {
        documentId,
        content: data.content,
        anchorFrom: data.anchorFrom,
        anchorTo: data.anchorTo,
        anchorText: data.anchorText,
        color: data.color,
        source: data.source,
        metadata: data.metadata ? (data.metadata as any) : undefined,
      },
    });
  },

  async updateNoteStatus(noteId: string, status: NoteStatus) {
    return prisma.documentNote.update({
      where: { id: noteId },
      data: { status },
    });
  },

  async updateNote(
    noteId: string,
    data: {
      status?: NoteStatus;
      content?: string;
      metadata?: Record<string, unknown>;
    },
  ) {
    return prisma.documentNote.update({
      where: { id: noteId },
      data: {
        ...(data.status && { status: data.status }),
        ...(data.content !== undefined && { content: data.content }),
        ...(data.metadata !== undefined && { metadata: data.metadata as any }),
      },
    });
  },

  async deleteNote(noteId: string) {
    return prisma.documentNote.delete({ where: { id: noteId } });
  },
};
