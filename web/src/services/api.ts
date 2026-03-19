import type { ApiResponse, AuthTokens, UserPublic, UserSettings, DocumentSummary, DocumentFull, DocVersion } from '@lexenlogos/shared';
import type { CreateDocumentInput, UpdateDocumentInput, SaveVersionInput, UpdateSettingsInput, UpdateUserInput } from '@lexenlogos/shared';

const BASE = '/api/v1';

let accessToken: string | null = localStorage.getItem('accessToken');
let refreshToken: string | null = localStorage.getItem('refreshToken');

export function setTokens(tokens: AuthTokens | null) {
  if (tokens) {
    accessToken = tokens.accessToken;
    refreshToken = tokens.refreshToken;
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
  } else {
    accessToken = null;
    refreshToken = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
}

export function getStoredTokens(): AuthTokens | null {
  const a = localStorage.getItem('accessToken');
  const r = localStorage.getItem('refreshToken');
  if (a && r) return { accessToken: a, refreshToken: r };
  return null;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (res.status === 401 && refreshToken) {
    const refreshRes = await fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (refreshRes.ok) {
      const body: ApiResponse<AuthTokens> = await refreshRes.json();
      if (body.data) {
        setTokens(body.data);
        headers['Authorization'] = `Bearer ${body.data.accessToken}`;
        const retryRes = await fetch(`${BASE}${path}`, { ...options, headers });
        if (!retryRes.ok) throw new Error(`API error: ${retryRes.status}`);
        return retryRes.json();
      }
    }

    setTokens(null);
    window.location.href = '/login';
    throw new Error('Session expired');
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `API error: ${res.status}`);
  }

  return res.json();
}

export const api = {
  auth: {
    register: (data: { email: string; password: string; displayName?: string }) =>
      request<ApiResponse<AuthTokens>>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data: { email: string; password: string }) =>
      request<ApiResponse<AuthTokens>>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    devLogin: () =>
      request<ApiResponse<AuthTokens>>('/auth/dev-login', { method: 'POST' }),
    googleUrl: () => `${BASE}/auth/google`,
  },

  users: {
    me: () => request<ApiResponse<UserPublic>>('/users/me'),
    update: (data: UpdateUserInput) =>
      request<ApiResponse<UserPublic>>('/users/me', { method: 'PATCH', body: JSON.stringify(data) }),
    delete: () => request<ApiResponse<void>>('/users/me', { method: 'DELETE' }),
  },

  documents: {
    list: (params?: { search?: string; sort?: string; order?: string }) => {
      const qs = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
      return request<ApiResponse<DocumentSummary[]>>(`/documents${qs}`);
    },
    get: (id: string) => request<ApiResponse<DocumentFull>>(`/documents/${id}`),
    create: (data: CreateDocumentInput) =>
      request<ApiResponse<DocumentFull>>('/documents', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: UpdateDocumentInput) =>
      request<ApiResponse<DocumentFull>>(`/documents/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) =>
      request<ApiResponse<void>>(`/documents/${id}`, { method: 'DELETE' }),
    sync: (id: string) =>
      request<ApiResponse<unknown>>(`/documents/${id}/sync`, { method: 'POST' }),
  },

  versions: {
    list: (docId: string) => request<ApiResponse<DocVersion[]>>(`/documents/${docId}/versions`),
    get: (docId: string, vId: string) => request<ApiResponse<DocVersion>>(`/documents/${docId}/versions/${vId}`),
    create: (docId: string, data: SaveVersionInput) =>
      request<ApiResponse<DocVersion>>(`/documents/${docId}/versions`, { method: 'POST', body: JSON.stringify(data) }),
  },

  settings: {
    get: () => request<ApiResponse<UserSettings>>('/settings'),
    update: (data: UpdateSettingsInput) =>
      request<ApiResponse<UserSettings>>('/settings', { method: 'PATCH', body: JSON.stringify(data) }),
  },

  ai: {
    ghostText: (data: Record<string, unknown>) =>
      request<ApiResponse<unknown>>('/ai/ghost-text', { method: 'POST', body: JSON.stringify(data) }),
    command: (data: Record<string, unknown>) =>
      request<ApiResponse<unknown>>('/ai/command', { method: 'POST', body: JSON.stringify(data) }),
    chat: (data: Record<string, unknown>) =>
      request<ApiResponse<{ reply: string }>>('/ai/chat', { method: 'POST', body: JSON.stringify(data) }),
    transcribe: async (audioBlob: Blob): Promise<ApiResponse<{ text: string; tokensUsed: number }>> => {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      const headers: Record<string, string> = {};
      const storedToken = localStorage.getItem('accessToken');
      if (storedToken) headers['Authorization'] = `Bearer ${storedToken}`;
      const res = await fetch(`${BASE}/ai/transcribe`, {
        method: 'POST',
        headers,
        body: formData,
      });
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      return res.json();
    },
  },

  notes: {
    list: (documentId: string) =>
      request<ApiResponse<unknown[]>>(`/documents/${documentId}/notes`),
    create: (documentId: string, data: Record<string, unknown>) =>
      request<ApiResponse<unknown>>(`/documents/${documentId}/notes`, { method: 'POST', body: JSON.stringify(data) }),
    updateStatus: (noteId: string, status: string) =>
      request<ApiResponse<unknown>>(`/documents/notes/${noteId}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    update: (noteId: string, data: Record<string, unknown>) =>
      request<ApiResponse<unknown>>(`/documents/notes/${noteId}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (noteId: string) =>
      request<ApiResponse<void>>(`/documents/notes/${noteId}`, { method: 'DELETE' }),
  },

  profile: {
    get: () => request<ApiResponse<unknown>>('/profile'),
    onboarding: (data: Record<string, unknown>) =>
      request<ApiResponse<unknown>>('/profile/onboarding', { method: 'POST', body: JSON.stringify(data) }),
    update: (data: Record<string, unknown>) =>
      request<ApiResponse<unknown>>('/profile', { method: 'PATCH', body: JSON.stringify(data) }),
  },

  tokens: {
    balance: () => request<ApiResponse<unknown>>('/tokens/balance'),
    history: (page = 1, limit = 20) =>
      request<ApiResponse<unknown>>(`/tokens/history?page=${page}&limit=${limit}`),
  },
};
