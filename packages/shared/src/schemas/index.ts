import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(1).max(100).optional(),
});

export const updateUserSchema = z.object({
  displayName: z.string().min(1).max(100).optional(),
  avatarUrl: z.string().url().optional().nullable(),
});

export const createDocumentSchema = z.object({
  title: z.string().min(1).max(500).optional().default('Untitled'),
  docType: z.enum(['NOTE', 'ESSAY', 'ARTICLE', 'STORY', 'PAPER', 'BOOK_CHAPTER', 'LETTER', 'REPORT', 'OTHER']).optional().default('NOTE'),
});

export const updateDocumentSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  docType: z.enum(['NOTE', 'ESSAY', 'ARTICLE', 'STORY', 'PAPER', 'BOOK_CHAPTER', 'LETTER', 'REPORT', 'OTHER']).optional(),
  status: z.enum(['DRAFT', 'IN_PROGRESS', 'REVIEW', 'FINAL', 'ARCHIVED']).optional(),
  currentContent: z.string().optional().nullable(),
});

export const saveVersionSchema = z.object({
  content: z.string(),
  commitMessage: z.string().max(500).optional(),
});

export const updateSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  editorFont: z.string().max(100).optional(),
  editorFontSize: z.number().min(12).max(32).optional(),
  autoSaveInterval: z.number().min(5).max(300).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;
export type SaveVersionInput = z.infer<typeof saveVersionSchema>;
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
