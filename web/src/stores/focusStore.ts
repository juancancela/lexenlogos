import { create } from 'zustand';

interface FocusState {
  isFocused: boolean;
  enterFocus: () => void;
  exitFocus: () => void;
  toggleFocus: () => void;
}

export const useFocusStore = create<FocusState>((set) => ({
  isFocused: false,
  enterFocus: () => set({ isFocused: true }),
  exitFocus: () => set({ isFocused: false }),
  toggleFocus: () => set((s) => ({ isFocused: !s.isFocused })),
}));
