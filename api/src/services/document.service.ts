import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/error-handler.js';
import type { DocumentSummary, DocumentFull } from '@lexenlogos/shared';

function countWords(text: string | null): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function toSummary(doc: any): DocumentSummary {
  return {
    id: doc.id,
    title: doc.title,
    docType: doc.docType,
    status: doc.status,
    wordCount: doc.wordCount,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function toFull(doc: any): DocumentFull {
  return {
    ...toSummary(doc),
    currentContent: doc.currentContent,
  };
}

export const documentService = {
  async list(userId: string, query: { search?: string; sort?: string; order?: string }): Promise<DocumentSummary[]> {
    const where: any = { userId, archivedAt: null };

    if (query.search) {
      where.title = { contains: query.search, mode: 'insensitive' };
    }

    const orderBy: any = {};
    const sortField = query.sort || 'updatedAt';
    const sortOrder = query.order || 'desc';
    orderBy[sortField] = sortOrder;

    const docs = await prisma.document.findMany({
      where,
      orderBy,
      select: {
        id: true, title: true, docType: true, status: true,
        wordCount: true, createdAt: true, updatedAt: true,
      },
    });

    return docs.map(toSummary);
  },

  async getById(userId: string, docId: string): Promise<DocumentFull> {
    const doc = await prisma.document.findFirst({
      where: { id: docId, userId },
    });
    if (!doc) throw new AppError(404, 'Document not found');
    return toFull(doc);
  },

  async create(userId: string, data: { title?: string; docType?: string }): Promise<DocumentFull> {
    const doc = await prisma.document.create({
      data: {
        userId,
        title: data.title || 'Untitled',
        docType: (data.docType as any) || 'NOTE',
      },
    });
    return toFull(doc);
  },

  async update(userId: string, docId: string, data: {
    title?: string;
    docType?: string;
    status?: string;
    currentContent?: string | null;
  }): Promise<DocumentFull> {
    const existing = await prisma.document.findFirst({ where: { id: docId, userId } });
    if (!existing) throw new AppError(404, 'Document not found');

    const updateData: any = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.docType !== undefined) updateData.docType = data.docType;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.currentContent !== undefined) {
      updateData.currentContent = data.currentContent;
      updateData.wordCount = countWords(data.currentContent);
    }

    const doc = await prisma.document.update({
      where: { id: docId },
      data: updateData,
    });
    return toFull(doc);
  },

  async archive(userId: string, docId: string): Promise<void> {
    const existing = await prisma.document.findFirst({ where: { id: docId, userId } });
    if (!existing) throw new AppError(404, 'Document not found');

    await prisma.document.update({
      where: { id: docId },
      data: { archivedAt: new Date(), status: 'ARCHIVED' },
    });
  },
};
