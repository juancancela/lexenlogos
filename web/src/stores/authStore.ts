import { create } from 'zustand';
import type { UserPublic } from '@lexenlogos/shared';
import { api, setTokens, getStoredTokens } from '@/services/api';

interface AuthState {
  user: UserPublic | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  initialize: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  devLogin: () => Promise<void>;
  setTokensAndFetch: (accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  completeOnboarding: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: !!getStoredTokens(),
  isLoading: false,

  initialize: async () => {
    const tokens = getStoredTokens();
    if (!tokens) return;
    try {
      set({ isLoading: true });
      const res = await api.users.me();
      set({ user: res.data ?? null, isAuthenticated: true });
    } catch {
      setTokens(null);
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  },

  loginWithEmail: async (email, password) => {
    const res = await api.auth.login({ email, password });
    if (res.data) {
      setTokens(res.data);
      const userRes = await api.users.me();
      set({ user: userRes.data ?? null, isAuthenticated: true });
    }
  },

  registerWithEmail: async (email, password, displayName) => {
    const res = await api.auth.register({ email, password, displayName });
    if (res.data) {
      setTokens(res.data);
      const userRes = await api.users.me();
      set({ user: userRes.data ?? null, isAuthenticated: true });
    }
  },

  devLogin: async () => {
    const res = await api.auth.devLogin();
    if (res.data) {
      setTokens(res.data);
      const userRes = await api.users.me();
      set({ user: userRes.data ?? null, isAuthenticated: true });
    }
  },

  setTokensAndFetch: async (accessToken, refreshToken) => {
    setTokens({ accessToken, refreshToken });
    const res = await api.users.me();
    set({ user: res.data ?? null, isAuthenticated: true });
  },

  logout: () => {
    setTokens(null);
    set({ user: null, isAuthenticated: false });
  },

  refreshUser: async () => {
    try {
      const res = await api.users.me();
      set({ user: res.data ?? null });
    } catch { /* ignore */ }
  },

  completeOnboarding: () => {
    set((state) => ({
      user: state.user ? { ...state.user, onboarded: true } : null,
    }));
  },
}));
