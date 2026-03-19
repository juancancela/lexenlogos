import { create } from 'zustand';
import { api } from '@/services/api';

interface TokenState {
  balance: number | null;
  isLoading: boolean;
  fetchBalance: () => Promise<void>;
  deductLocally: (amount: number) => void;
}

export const useTokenStore = create<TokenState>((set) => ({
  balance: null,
  isLoading: false,

  fetchBalance: async () => {
    set({ isLoading: true });
    try {
      const res = await api.tokens.balance();
      const data = res.data as { balance: number } | undefined;
      set({ balance: data?.balance ?? null });
    } catch {
      /* silently fail — balance is non-critical */
    } finally {
      set({ isLoading: false });
    }
  },

  deductLocally: (amount: number) => {
    set((state) => ({
      balance: state.balance !== null ? Math.max(0, state.balance - amount) : null,
    }));
  },
}));
