import { useEffect, useCallback } from 'react';
import { Mic, MicOff, Send, Trash2, Loader2 } from 'lucide-react';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { useDocumentStore } from '@/stores/documentStore';
import { useAIStore } from '@/stores/aiStore';
import { api } from '@/services/api';
import { cn } from '@/lib/utils';

export function VoiceInterface() {
  const { activeDocument, updateContent } = useDocumentStore();
  const { isRecording, isSupported, transcript, interimTranscript, error, toggleRecording, clearTranscript } = useVoiceInput();
  const { isStreaming } = useAIStore();

  const handleInsert = useCallback(async () => {
    if (!transcript.trim() || !activeDocument) return;

    // Ask AI to clean up the transcription and insert it
    try {
      const res = await api.ai.command({
        documentId: activeDocument.id,
        command: '/voice-insert',
        selectedText: transcript,
        fullContent: activeDocument.currentContent || '',
      });
      const cleanedText = (res.data as any)?.text || transcript;
      const newContent = (activeDocument.currentContent || '') + `<p>${cleanedText}</p>`;
      updateContent(newContent);
      clearTranscript();
    } catch {
      // Fallback: insert raw transcript
      const newContent = (activeDocument.currentContent || '') + `<p>${transcript}</p>`;
      updateContent(newContent);
      clearTranscript();
    }
  }, [transcript, activeDocument, updateContent, clearTranscript]);

  if (!activeDocument) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center bg-[var(--bg-editor)]">
        <Mic size={32} className="text-[var(--text-secondary)] opacity-40 mb-4" />
        <p className="text-sm text-[var(--text-secondary)]">Open a document to start dictating</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[var(--bg-editor)] px-6 py-8">
      {/* Recording status */}
      <div className="flex-1 flex flex-col items-center justify-center">
        {/* Mic button */}
        <button
          onClick={toggleRecording}
          disabled={!isSupported}
          className={cn(
            'w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 mb-8',
            isRecording
              ? 'bg-red-500 text-white shadow-lg shadow-red-500/30 animate-pulse'
              : 'bg-[var(--accent)] text-white hover:opacity-90 shadow-lg shadow-[var(--accent)]/20',
            !isSupported && 'opacity-40 cursor-not-allowed',
          )}
        >
          {isRecording ? <MicOff size={36} /> : <Mic size={36} />}
        </button>

        <p className="text-sm text-[var(--text-secondary)] mb-2">
          {!isSupported
            ? 'Voice not supported in this browser. Try Chrome or Edge.'
            : isRecording
              ? 'Listening... Tap to stop'
              : 'Tap to start speaking'}
        </p>

        {error && (
          <p className="text-xs text-red-500 mb-4">{error}</p>
        )}

        {/* Live transcript */}
        {(transcript || interimTranscript) && (
          <div className="w-full max-w-md mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
              Transcript
            </p>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
              {transcript}
              {interimTranscript && (
                <span className="text-[var(--text-secondary)] opacity-60">{interimTranscript}</span>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Actions */}
      {transcript && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            onClick={clearTranscript}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
          >
            <Trash2 size={14} />
            Discard
          </button>
          <button
            onClick={handleInsert}
            disabled={isStreaming}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isStreaming ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            Insert into document
          </button>
        </div>
      )}

      {/* Recent context */}
      {activeDocument.currentContent && (
        <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4 max-h-[150px] overflow-y-auto">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
            Recent context
          </p>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-4"
            dangerouslySetInnerHTML={{
              __html: activeDocument.currentContent.slice(-500),
            }}
          />
        </div>
      )}
    </div>
  );
}
