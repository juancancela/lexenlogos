import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { Editor } from '@tiptap/react';
import {
  Sparkles,
  PenLine,
  Expand,
  FileText,
  ArrowRight,
  MessageSquare,
  Loader2,
  Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/services/api';
import { useDocumentStore } from '@/stores/documentStore';

interface InlineCommandPaletteProps {
  editor: Editor;
  visible: boolean;
  onClose: () => void;
}

interface SlashCommand {
  id: string;
  label: string;
  description: string;
  icon: typeof Sparkles;
}

const COMMANDS: SlashCommand[] = [
  { id: 'rewrite', label: '/rewrite', description: 'Rewrite selected text', icon: PenLine },
  { id: 'expand', label: '/expand', description: 'Expand into more detail', icon: Expand },
  { id: 'summarize', label: '/summarize', description: 'Summarize selected text', icon: FileText },
  { id: 'formal', label: '/formal', description: 'Make text more formal', icon: ArrowRight },
  { id: 'casual', label: '/casual', description: 'Make text more casual', icon: MessageSquare },
  { id: 'brainstorm', label: '/brainstorm', description: 'Brainstorm related ideas', icon: Sparkles },
  { id: 'research', label: '/research', description: 'Research a topic', icon: Search },
];

export function InlineCommandPalette({ editor, visible, onClose }: InlineCommandPaletteProps) {
  const [filter, setFilter] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isExecuting, setIsExecuting] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const paletteRef = useRef<HTMLDivElement>(null);
  const documentId = useDocumentStore((s) => s.activeDocument?.id);

  const filtered = useMemo(
    () =>
      COMMANDS.filter(
        (cmd) =>
          cmd.id.includes(filter.toLowerCase()) ||
          cmd.description.toLowerCase().includes(filter.toLowerCase()),
      ),
    [filter],
  );

  const updatePosition = useCallback(() => {
    const { view } = editor;
    const { from } = view.state.selection;
    const coords = view.coordsAtPos(from);
    const wrapper = view.dom.closest('.editor-wrapper')?.getBoundingClientRect();
    if (!wrapper) return;
    setPosition({
      top: coords.bottom - wrapper.top + 4,
      left: coords.left - wrapper.left,
    });
  }, [editor]);

  useEffect(() => {
    if (visible) {
      setFilter('');
      setSelectedIndex(0);
      updatePosition();
    }
  }, [visible, updatePosition]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [filter]);

  const executeCommand = useCallback(
    async (command: SlashCommand) => {
      if (!documentId || isExecuting) return;

      const { state } = editor;
      const { from, to } = state.selection;

      let slashFrom = from;
      const textBefore = state.doc.textBetween(Math.max(0, from - 20), from, '\n');
      const slashIdx = textBefore.lastIndexOf('/');
      if (slashIdx !== -1) {
        slashFrom = from - (textBefore.length - slashIdx);
      }

      const hasSelection = from !== to;
      let selectedText: string;

      if (hasSelection) {
        selectedText = state.doc.textBetween(from, to, '\n');
      } else {
        const $pos = state.doc.resolve(from);
        const parent = $pos.parent;
        selectedText = parent.textContent;
      }

      editor.chain().focus().deleteRange({ from: slashFrom, to: from }).run();

      onClose();
      setIsExecuting(true);

      try {
        const res = await api.ai.command({
          documentId,
          command: command.id,
          selectedText,
          fullContent: editor.getHTML(),
        });

        const result = (res.data as { result?: string } | undefined)?.result;
        if (result) {
          if (hasSelection) {
            editor.chain().focus().deleteRange({ from, to }).insertContentAt(from, result).run();
          } else {
            editor.chain().focus().insertContent(result).run();
          }
        }
      } catch {
        // silently fail — user can retry
      } finally {
        setIsExecuting(false);
      }
    },
    [documentId, editor, isExecuting, onClose],
  );

  useEffect(() => {
    if (!visible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        setSelectedIndex((i) => (i + 1) % filtered.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (filtered[selectedIndex]) executeCommand(filtered[selectedIndex]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Backspace' && filter === '') {
        onClose();
      } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
        setFilter((f) => f + e.key);
      } else if (e.key === 'Backspace') {
        setFilter((f) => f.slice(0, -1));
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [visible, filtered, selectedIndex, filter, executeCommand, onClose]);

  useEffect(() => {
    if (!visible) return;
    const handleClick = (e: MouseEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [visible, onClose]);

  if (!visible && !isExecuting) return null;

  if (isExecuting) {
    return (
      <div
        className="absolute z-40 flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] shadow-md"
        style={{ top: position.top, left: position.left }}
      >
        <Loader2 size={14} className="text-[var(--accent)] animate-spin" />
        <span className="text-xs text-[var(--text-secondary)]">Running command…</span>
      </div>
    );
  }

  return (
    <div
      ref={paletteRef}
      className="absolute z-40 w-64 rounded-lg border border-[var(--border)] bg-[var(--bg-editor)] shadow-lg overflow-hidden"
      style={{ top: position.top, left: position.left }}
    >
      <div className="px-3 py-2 border-b border-[var(--border)]">
        <span className="text-xs text-[var(--text-secondary)]">
          /{filter}
          <span className="animate-pulse">|</span>
        </span>
      </div>

      <div className="max-h-64 overflow-y-auto py-1">
        {filtered.length === 0 && (
          <div className="px-3 py-2 text-xs text-[var(--text-secondary)]">No commands found</div>
        )}
        {filtered.map((cmd, i) => {
          const Icon = cmd.icon;
          return (
            <button
              key={cmd.id}
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand(cmd);
              }}
              onMouseEnter={() => setSelectedIndex(i)}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors',
                i === selectedIndex
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]',
              )}
            >
              <Icon size={14} className="flex-shrink-0 opacity-60" />
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">{cmd.label}</div>
                <div className="text-[11px] text-[var(--text-secondary)] truncate">
                  {cmd.description}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="px-3 py-1.5 border-t border-[var(--border)] flex items-center gap-3">
        <span className="text-[10px] text-[var(--text-secondary)]">↑↓ navigate</span>
        <span className="text-[10px] text-[var(--text-secondary)]">↵ select</span>
        <span className="text-[10px] text-[var(--text-secondary)]">esc close</span>
      </div>
    </div>
  );
}
