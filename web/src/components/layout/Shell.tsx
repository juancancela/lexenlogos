import { useEffect } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { BottomBar } from './BottomBar';
import { Editor } from '@/components/editor/Editor';
import { NotesBar } from '@/components/notes/NotesBar';
import { useAuthStore } from '@/stores/authStore';
import { useDocumentStore } from '@/stores/documentStore';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { VoiceIndicator } from '@/components/voice/VoiceIndicator';
import { VoiceInterface } from '@/components/voice/VoiceInterface';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { FileText, X } from 'lucide-react';
import { useFocusStore } from '@/stores/focusStore';

export function Shell() {
  const { initialize } = useAuthStore();
  const { activeDocument } = useDocumentStore();
  const isMobile = useIsMobile();
  const { isFocused, exitFocus } = useFocusStore();

  useEffect(() => {
    initialize();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isFocused) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        exitFocus();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isFocused, exitFocus]);

  if (isFocused && activeDocument) {
    return (
      <div className="fixed inset-0 z-40 bg-[var(--bg-editor)] flex flex-col">
        <div className="absolute top-4 right-4 z-50">
          <button
            onClick={exitFocus}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-secondary)]/80 hover:bg-[var(--bg-secondary)] border border-[var(--border)]/50 backdrop-blur-sm transition-all opacity-30 hover:opacity-100"
            title="Exit Focus (Esc)"
          >
            <X size={14} />
            Exit Focus
          </button>
        </div>
        <div className="flex-1 overflow-y-auto focus-editor-container">
          <Editor hiddenMenuBar />
        </div>
        <CommandPalette />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        {!isMobile && <Sidebar />}
        <main className="flex-1 flex flex-col overflow-hidden min-w-0">
          {activeDocument ? (
            isMobile ? (
              <VoiceInterface />
            ) : (
              <>
                <div className="flex-1 flex overflow-hidden">
                  {!isMobile && <NotesBar />}
                  <div className="flex-1 overflow-hidden bg-[var(--bg-editor)]">
                    <Editor />
                  </div>
                </div>
                <BottomBar />
              </>
            )
          ) : (
            <EmptyState />
          )}
        </main>
      </div>
      <CommandPalette />
      <VoiceIndicator />
    </div>
  );
}

function EmptyState() {
  const { createDocument } = useDocumentStore();

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-6 bg-[var(--bg-editor)]">
      <div className="w-16 h-16 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center mb-6">
        <FileText size={28} className="text-[var(--accent)]" />
      </div>
      <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
        Your next masterpiece starts here
      </h2>
      <p className="text-sm text-[var(--text-secondary)] max-w-sm mb-6">
        Select a document from the sidebar or create a new one to begin writing.
      </p>
      <button
        onClick={() => createDocument()}
        className="px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
      >
        Create your first document
      </button>
    </div>
  );
}
