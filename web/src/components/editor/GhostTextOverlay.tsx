import { useState, useEffect, useCallback, useRef } from 'react';
import type { Editor } from '@tiptap/react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/services/api';
import { useDocumentStore } from '@/stores/documentStore';
import { useAIStore } from '@/stores/aiStore';

interface GhostTextOverlayProps {
  editor: Editor;
  lastKeystrokeTime: number;
}

const GHOST_DELAY_MS = 3000;

export function GhostTextOverlay({ editor, lastKeystrokeTime }: GhostTextOverlayProps) {
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const containerRef = useRef<HTMLDivElement>(null);

  const aiMode = useAIStore((s) => s.aiMode);
  const documentId = useDocumentStore((s) => s.activeDocument?.id);

  const isActive = aiMode === 'COLLABORATOR' || aiMode === 'COWRITER';

  const dismiss = useCallback(() => {
    setSuggestion(null);
    setPosition(null);
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const accept = useCallback(() => {
    if (!suggestion) return;
    editor.chain().focus().insertContent(suggestion).run();
    dismiss();
  }, [editor, suggestion, dismiss]);

  const getCursorCoords = useCallback((): { top: number; left: number } | null => {
    const { view } = editor;
    const { from } = view.state.selection;
    const coords = view.coordsAtPos(from);
    const editorRect = view.dom.closest('.editor-wrapper')?.getBoundingClientRect();
    if (!editorRect) return null;
    return {
      top: coords.top - editorRect.top,
      left: coords.left - editorRect.left,
    };
  }, [editor]);

  const fetchSuggestion = useCallback(async () => {
    if (!documentId || !isActive) return;

    const { state } = editor;
    const { from } = state.selection;
    const content = editor.getHTML();
    const textBefore = state.doc.textBetween(0, from, '\n');
    const textAfter = state.doc.textBetween(from, state.doc.content.size, '\n');

    const coords = getCursorCoords();
    if (!coords) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setPosition(coords);

    try {
      const res = await api.ai.ghostText({
        documentId,
        content,
        cursorContext: { textBefore: textBefore.slice(-500), textAfter: textAfter.slice(0, 200) },
      });

      if (controller.signal.aborted) return;

      const text = (res.data as { suggestion?: string } | undefined)?.suggestion;
      if (text) {
        setSuggestion(text);
      } else {
        dismiss();
      }
    } catch {
      if (!controller.signal.aborted) dismiss();
    } finally {
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }, [documentId, isActive, editor, getCursorCoords, dismiss]);

  useEffect(() => {
    if (!isActive || !lastKeystrokeTime) {
      dismiss();
      return;
    }

    clearTimeout(timerRef.current);
    dismiss();

    timerRef.current = setTimeout(() => {
      if (editor.isFocused) fetchSuggestion();
    }, GHOST_DELAY_MS);

    return () => clearTimeout(timerRef.current);
  }, [lastKeystrokeTime, isActive, editor, fetchSuggestion, dismiss]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!suggestion) return;

      if (e.key === 'Tab') {
        e.preventDefault();
        e.stopPropagation();
        accept();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        dismiss();
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [suggestion, accept, dismiss]);

  if (!isActive || (!suggestion && !isLoading) || !position) return null;

  return (
    <div
      ref={containerRef}
      className="absolute z-30 pointer-events-none max-w-md"
      style={{ top: position.top, left: position.left }}
    >
      {isLoading && !suggestion && (
        <div className="pointer-events-auto flex items-center gap-1.5 px-2 py-1 rounded-md bg-[var(--bg-secondary)] border border-[var(--border)] shadow-sm">
          <Sparkles size={12} className="text-[var(--accent)] animate-pulse" />
          <span className="text-xs text-[var(--text-secondary)]">Thinking…</span>
        </div>
      )}

      {suggestion && (
        <div className="pointer-events-auto">
          <div
            className={cn(
              'inline-block px-2 py-0.5 rounded-md',
              'bg-[var(--ai-ghost)] text-[var(--accent)]',
              'font-[var(--font-editor)] text-[18px] leading-[1.75]',
              'whitespace-pre-wrap',
            )}
          >
            {suggestion}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-1.5 py-0.5 rounded border border-[var(--border)]">
              Tab ↹ to accept
            </span>
            <span className="text-[10px] text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-1.5 py-0.5 rounded border border-[var(--border)]">
              Esc to dismiss
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
