import { useState, useCallback } from 'react';
import { Mic, X, Send, Trash2, Loader2 } from 'lucide-react';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { useDocumentStore } from '@/stores/documentStore';
import { cn } from '@/lib/utils';

export function VoiceIndicator() {
  const { isRecording, transcript, interimTranscript, stopRecording, clearTranscript } = useVoiceInput();
  const { activeDocument } = useDocumentStore();
  const [isInserting, setIsInserting] = useState(false);

  const handleInsert = useCallback(async () => {
    if (!transcript.trim() || !activeDocument) return;
    setIsInserting(true);
    try {
      const editorEl = document.querySelector('.tiptap-editor') as HTMLElement;
      if (editorEl) {
        const p = document.createElement('p');
        p.textContent = transcript;
        editorEl.appendChild(p);
        editorEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } finally {
      setIsInserting(false);
      clearTranscript();
    }
  }, [transcript, activeDocument, clearTranscript]);

  const showBar = isRecording || transcript;
  if (!showBar) return null;

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border)] shadow-xl max-w-lg">
      {isRecording && (
        <div className="relative flex-shrink-0">
          <Mic size={16} className="text-red-500" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500 animate-ping" />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-xs text-[var(--text-primary)] truncate">
          {isRecording
            ? (interimTranscript || transcript || 'Listening...')
            : transcript}
        </p>
      </div>

      {isRecording ? (
        <button
          onClick={stopRecording}
          className="flex-shrink-0 p-1 rounded-full hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          title="Stop recording"
        >
          <X size={14} />
        </button>
      ) : transcript && (
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={clearTranscript}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Discard"
          >
            <Trash2 size={13} />
          </button>
          <button
            onClick={handleInsert}
            disabled={isInserting}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent)] text-white text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            title="Insert into editor"
          >
            {isInserting ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
            Insert
          </button>
        </div>
      )}
    </div>
  );
}
