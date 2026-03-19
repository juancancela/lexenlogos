export const DEFAULT_TOKEN_BALANCE = 100;
export const DEFAULT_AUTO_SAVE_INTERVAL = 30; // seconds
export const DEFAULT_EDITOR_FONT_SIZE = 18;
export const DEFAULT_EDITOR_FONT = 'default';
export const DEFAULT_THEME = 'system' as const;

export const MAX_DOCUMENT_TITLE_LENGTH = 500;
export const MAX_DOCUMENTS_PER_PAGE = 50;

export const TOKEN_COSTS = {
  GHOST_TEXT: 1,
  INLINE_COMMAND: 3,
  RESEARCH: 10,
  BRAINSTORM: 15,
  VOICE_PER_MINUTE: 5,
  SYNC: 2,
} as const;

export const PLANS = {
  FREE: { name: 'Free', tokensPerMonth: 100, maxDocuments: 3, price: 0 },
  STARTER: { name: 'Starter', tokensPerMonth: 1000, maxDocuments: -1, price: 9 },
  PROFESSIONAL: { name: 'Professional', tokensPerMonth: 5000, maxDocuments: -1, price: 19 },
  UNLIMITED: { name: 'Unlimited', tokensPerMonth: 50000, maxDocuments: -1, price: 39 },
} as const;

export const DOC_TYPE_LABELS: Record<string, string> = {
  NOTE: 'Note',
  ESSAY: 'Essay',
  ARTICLE: 'Article',
  STORY: 'Story',
  PAPER: 'Paper',
  BOOK_CHAPTER: 'Book Chapter',
  LETTER: 'Letter',
  REPORT: 'Report',
  OTHER: 'Other',
};
