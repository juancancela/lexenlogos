import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/error-handler.js';
import type { DocVersion } from '@lexenlogos/shared';

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function toDto(v: any): DocVersion {
  return {
    id: v.id,
    documentId: v.documentId,
    content: v.content,
    wordCount: v.wordCount,
    versionNumber: v.versionNumber,
    commitMessage: v.commitMessage,
    isSynced: v.isSynced,
    createdAt: v.createdAt.toISOString(),
  };
}

export const versionService = {
  async list(userId: string, docId: string): Promise<DocVersion[]> {
    const doc = await prisma.document.findFirst({
      where: { id: docId, userId },
      select: { id: true },
    });
    if (!doc) throw new AppError(404, 'Document not found');

    const versions = await prisma.docVersion.findMany({
      where: { documentId: docId },
      orderBy: { versionNumber: 'desc' },
    });
    return versions.map(toDto);
  },

  async getOne(userId: string, docId: string, versionId: string): Promise<DocVersion> {
    const doc = await prisma.document.findFirst({
      where: { id: docId, userId },
      select: { id: true },
    });
    if (!doc) throw new AppError(404, 'Document not found');

    const version = await prisma.docVersion.findFirst({
      where: { id: versionId, documentId: docId },
    });
    if (!version) throw new AppError(404, 'Version not found');
    return toDto(version);
  },

  async create(userId: string, docId: string, data: { content: string; commitMessage?: string }): Promise<DocVersion> {
    const doc = await prisma.document.findFirst({
      where: { id: docId, userId },
      select: { id: true },
    });
    if (!doc) throw new AppError(404, 'Document not found');

    const lastVersion = await prisma.docVersion.findFirst({
      where: { documentId: docId },
      orderBy: { versionNumber: 'desc' },
      select: { versionNumber: true },
    });

    const nextVersion = (lastVersion?.versionNumber ?? 0) + 1;
    const wc = countWords(data.content);

    const [version] = await prisma.$transaction([
      prisma.docVersion.create({
        data: {
          documentId: docId,
          content: data.content,
          wordCount: wc,
          versionNumber: nextVersion,
          commitMessage: data.commitMessage || `Version ${nextVersion}`,
        },
      }),
      prisma.document.update({
        where: { id: docId },
        data: { currentContent: data.content, wordCount: wc },
      }),
    ]);

    return toDto(version);
  },
};
