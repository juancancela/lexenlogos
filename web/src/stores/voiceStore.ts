import { create } from 'zustand';

interface VoiceState {
  isRecording: boolean;
  isProcessing: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  isSupported: boolean;
  setRecording: (v: boolean) => void;
  setProcessing: (v: boolean) => void;
  setTranscript: (t: string) => void;
  appendTranscript: (t: string) => void;
  setInterimTranscript: (t: string) => void;
  setError: (e: string | null) => void;
  setSupported: (v: boolean) => void;
  clear: () => void;
}

export const useVoiceStore = create<VoiceState>((set) => ({
  isRecording: false,
  isProcessing: false,
  transcript: '',
  interimTranscript: '',
  error: null,
  isSupported: typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window),

  setRecording: (v) => set({ isRecording: v }),
  setProcessing: (v) => set({ isProcessing: v }),
  setTranscript: (t) => set({ transcript: t }),
  appendTranscript: (t) => set((s) => ({ transcript: s.transcript ? `${s.transcript} ${t}` : t })),
  setInterimTranscript: (t) => set({ interimTranscript: t }),
  setError: (e) => set({ error: e }),
  setSupported: (v) => set({ isSupported: v }),
  clear: () => set({ transcript: '', interimTranscript: '', error: null }),
}));
