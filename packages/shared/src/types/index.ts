export type Role = 'USER' | 'PREMIUM' | 'ADMIN' | 'SUPER_ADMIN';
export type DocType = 'NOTE' | 'ESSAY' | 'ARTICLE' | 'STORY' | 'PAPER' | 'BOOK_CHAPTER' | 'LETTER' | 'REPORT' | 'OTHER';
export type DocStatus = 'DRAFT' | 'IN_PROGRESS' | 'REVIEW' | 'FINAL' | 'ARCHIVED';
export type AuthProvider = 'google' | 'github' | 'local';
export type Theme = 'light' | 'dark' | 'system';
export type AIMode = 'OBSERVER' | 'ADVISOR' | 'COLLABORATOR' | 'COWRITER';
export type NoteStatus = 'ACTIVE' | 'RESOLVED' | 'HIDDEN';
export type InteractionType = 'GHOST_TEXT' | 'REWRITE' | 'EXPAND' | 'SUMMARIZE' | 'RESEARCH' | 'BRAINSTORM' | 'FEEDBACK' | 'CHAT';
export type Feedback = 'HELPFUL' | 'NEUTRAL' | 'UNHELPFUL' | 'DISMISSED';
export type TokenTxType = 'PURCHASE' | 'USAGE' | 'BONUS' | 'REFUND' | 'SUBSCRIPTION_CREDIT';

export interface UserPublic {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: Role;
  tokenBalance: number;
  onboarded: boolean;
  createdAt: string;
}

export interface UserSettings {
  theme: Theme;
  editorFont: string;
  editorFontSize: number;
  autoSaveInterval: number;
  aiMode: AIMode;
  ghostTextEnabled: boolean;
  notesEnabled: boolean;
}

export interface WriterProfile {
  id: string;
  userId: string;
  writingStyle: string | null;
  genres: string[] | null;
  influences: string[] | null;
  profession: string | null;
  goals: string[] | null;
  tonePreferences: string | null;
  vocabularyLevel: string | null;
  aiPersonality: string;
  version: number;
}

export interface DocumentSummary {
  id: string;
  title: string;
  docType: DocType;
  status: DocStatus;
  wordCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentFull extends DocumentSummary {
  currentContent: string | null;
}

export interface DocVersion {
  id: string;
  documentId: string;
  content: string;
  wordCount: number;
  versionNumber: number;
  commitMessage: string | null;
  isSynced: boolean;
  createdAt: string;
}

export interface DocumentNote {
  id: string;
  documentId: string;
  content: string;
  status: NoteStatus;
  anchorFrom: number | null;
  anchorTo: number | null;
  anchorText: string | null;
  color: string;
  source: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface AIInteractionRecord {
  id: string;
  userId: string;
  documentId: string | null;
  interactionType: InteractionType;
  prompt: string;
  response: string | null;
  tokensUsed: number;
  modelUsed: string | null;
  feedback: Feedback | null;
  createdAt: string;
}

export interface TokenTransactionRecord {
  id: string;
  userId: string;
  amount: number;
  type: TokenTxType;
  description: string | null;
  referenceId: string | null;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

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

export interface AICompletionRequest {
  documentId: string;
  content: string;
  cursorPosition?: number;
  instruction?: string;
  type: InteractionType;
}

export interface AICompletionResponse {
  text: string;
  tokensUsed: number;
  interactionId: string;
}

export interface OnboardingData {
  displayName: string;
  profession: string;
  genres: string[];
  influences: string[];
  aiPersonality: string;
}
