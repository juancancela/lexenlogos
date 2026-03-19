import { useState, useEffect, useCallback, useRef } from 'react';
import type { Editor } from '@tiptap/react';
import {
  PenLine, Expand, FileText, ArrowRight, MessageSquare, Sparkles, Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDocumentStore } from '@/stores/documentStore';
import { useNoteStore } from '@/stores/noteStore';

interface SelectionMenuProps {
  editor: Editor;
}

export interface CommandDef {
  id: string;
  label: string;
  icon: typeof PenLine;
  color: string;
}

export const COMMANDS: CommandDef[] = [
  { id: 'rewrite', label: 'Rewrite', icon: PenLine, color: '#8B5CF6' },
  { id: 'expand', label: 'Expand', icon: Expand, color: '#3B82F6' },
  { id: 'summarize', label: 'Summarize', icon: FileText, color: '#10B981' },
  { id: 'formal', label: 'Formal', icon: ArrowRight, color: '#6366F1' },
  { id: 'casual', label: 'Casual', icon: MessageSquare, color: '#F59E0B' },
  { id: 'brainstorm', label: 'Brainstorm', icon: Sparkles, color: '#EC4899' },
  { id: 'research', label: 'Research', icon: Search, color: '#14B8A6' },
];

function getBlockLineNumber(editor: Editor, pos: number): number | null {
  try {
    const domAtPos = editor.view.domAtPos(pos);
    let node = domAtPos.node as HTMLElement;
    const editorDom = editor.view.dom;
    while (node && node.parentElement !== editorDom) {
      node = node.parentElement as HTMLElement;
    }
    if (!node || node.parentElement !== editorDom) return null;
    const blocks = editorDom.querySelectorAll(':scope > *');
    for (let i = 0; i < blocks.length; i++) {
      if (blocks[i] === node) return i + 1;
    }
  } catch { /* ignore */ }
  return null;
}

export function SelectionMenu({ editor }: SelectionMenuProps) {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const documentId = useDocumentStore((s) => s.activeDocument?.id);
  const { createNote } = useNoteStore();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!editor) return;

    const handleSelectionUpdate = () => {
      const { from, to } = editor.state.selection;
      const hasSelection = from !== to;

      if (hasSelection) {
        const coords = editor.view.coordsAtPos(from);
        const wrapper = editor.view.dom.closest('.editor-wrapper')?.getBoundingClientRect();
        if (wrapper) {
          setPosition({
            top: coords.top - wrapper.top - 44,
            left: Math.max(0, coords.left - wrapper.left),
          });
        }
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    editor.on('selectionUpdate', handleSelectionUpdate);
    return () => { editor.off('selectionUpdate', handleSelectionUpdate); };
  }, [editor]);

  useEffect(() => {
    if (!visible) return;
    const handleMouseDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        // selection change will handle visibility
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, [visible]);

  const stageCommand = useCallback(async (command: CommandDef) => {
    if (!documentId) return;

    const { from, to } = editor.state.selection;
    if (from === to) return;

    const selectedText = editor.state.doc.textBetween(from, to, '\n');
    const labelId = crypto.randomUUID();
    const lineNumber = getBlockLineNumber(editor, from);

    editor.chain().focus().setHighlight({ color: command.color + '30' }).run();

    requestAnimationFrame(() => {
      const marks = editor.view.dom.querySelectorAll('mark');
      marks.forEach((mark) => {
        const el = mark as HTMLElement;
        const bg = el.style.backgroundColor || '';
        if (bg && !el.dataset.noteLabel) {
          el.dataset.noteLabel = labelId;
          el.style.setProperty('--mark-outline', command.color + '50');
          el.style.setProperty('--mark-outline-hover', command.color + '80');
        }
      });
    });

    setVisible(false);

    await createNote(documentId, {
      content: '',
      anchorFrom: from,
      anchorTo: to,
      anchorText: selectedText,
      color: command.color,
      source: 'AI_COMMAND',
      status: 'ACTIVE',
      metadata: {
        command: command.id,
        commandLabel: command.label,
        aiStatus: 'pending',
        lineNumber,
        labelId,
        selectedText,
      },
    } as any);
  }, [documentId, editor, createNote]);

  return (
    <>
      {visible && (
        <div
          ref={menuRef}
          className="absolute z-40 flex items-center gap-0.5 px-1 py-1 rounded-lg bg-[var(--bg-primary)] border border-[var(--border)] shadow-lg"
          style={{ top: position.top, left: position.left }}
          onMouseDown={(e) => e.preventDefault()}
        >
          {COMMANDS.map((cmd) => {
            const Icon = cmd.icon;
            return (
              <button
                key={cmd.id}
                onClick={() => stageCommand(cmd)}
                className={cn(
                  'flex items-center gap-1 px-2 py-1.5 rounded-md text-xs transition-colors',
                  'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]',
                )}
                title={cmd.label}
              >
                <Icon size={13} />
                <span className="hidden sm:inline">{cmd.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
