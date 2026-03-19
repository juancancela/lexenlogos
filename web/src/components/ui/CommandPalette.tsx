import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Search, FileText, Plus, Settings, Sun, Moon, Download, Upload,
  Sparkles, Eye, MessageSquare, PenLine, Wand2, Focus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDocumentStore } from '@/stores/documentStore';
import { useThemeStore } from '@/stores/themeStore';
import { useFocusStore } from '@/stores/focusStore';
import { cn } from '@/lib/utils';

interface Command {
  id: string;
  label: string;
  description?: string;
  icon: typeof Search;
  section: string;
  action: () => void;
  keywords?: string[];
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { documents, activeDocument, openDocument, createDocument } = useDocumentStore();
  const { theme, setTheme } = useThemeStore();
  const { isFocused, toggleFocus } = useFocusStore();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  const commands = useMemo((): Command[] => {
    const cmds: Command[] = [
      { id: 'new-doc', label: 'New Document', icon: Plus, section: 'Actions', action: () => { createDocument(); close(); }, keywords: ['create', 'add'] },
      { id: 'settings', label: 'Settings', icon: Settings, section: 'Actions', action: () => { navigate('/settings'); close(); }, keywords: ['preferences', 'config'] },
      { id: 'toggle-theme', label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode', icon: theme === 'dark' ? Sun : Moon, section: 'Actions', action: () => { setTheme(theme === 'dark' ? 'light' : 'dark'); close(); }, keywords: ['theme', 'dark', 'light'] },
      { id: 'toggle-focus', label: isFocused ? 'Exit Focus Mode' : 'Enter Focus Mode', description: 'Distraction-free writing', icon: Focus, section: 'Actions', action: () => { toggleFocus(); close(); }, keywords: ['focus', 'distraction', 'zen', 'immersive'] },
    ];

    documents.forEach((doc) => {
      cmds.push({
        id: `doc-${doc.id}`,
        label: doc.title,
        description: doc.docType,
        icon: FileText,
        section: 'Documents',
        action: () => { openDocument(doc.id); close(); },
        keywords: [doc.title.toLowerCase(), doc.docType],
      });
    });

    if (activeDocument) {
      cmds.push(
        { id: 'ai-rewrite', label: '/rewrite', description: 'Rewrite selected text', icon: PenLine, section: 'AI Commands', action: close, keywords: ['rewrite'] },
        { id: 'ai-expand', label: '/expand', description: 'Expand into more detail', icon: Wand2, section: 'AI Commands', action: close, keywords: ['expand', 'elaborate'] },
        { id: 'ai-summarize', label: '/summarize', description: 'Summarize text', icon: FileText, section: 'AI Commands', action: close, keywords: ['summarize', 'summary'] },
        { id: 'ai-sync', label: 'Sync with AI', description: 'Analyze your writing', icon: Sparkles, section: 'AI Commands', action: close, keywords: ['sync', 'analyze'] },
      );
    }

    return cmds;
  }, [documents, activeDocument, theme, isFocused, navigate, createDocument, openDocument, setTheme, toggleFocus, close]);

  const filtered = useMemo(() => {
    let result = commands;

    if (query) {
      const q = query.toLowerCase();
      result = commands.filter((cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.description?.toLowerCase().includes(q) ||
        cmd.keywords?.some((k) => k.includes(q)),
      );
    }

    const lineNum = parseInt(query, 10);
    if (!isNaN(lineNum) && lineNum > 0 && activeDocument) {
      result = [{
        id: `goto-line-${lineNum}`,
        label: `Go to line ${lineNum}`,
        description: 'Jump to paragraph',
        icon: FileText,
        section: 'Navigation',
        action: () => {
          const editorEl = document.querySelector('.tiptap-editor');
          if (editorEl) {
            const blocks = editorEl.querySelectorAll(':scope > *');
            const targetIdx = Math.min(lineNum - 1, blocks.length - 1);
            const block = blocks[targetIdx];
            if (block) {
              block.scrollIntoView({ behavior: 'smooth', block: 'center' });
              block.classList.add('is-current-line');
              setTimeout(() => block.classList.remove('is-current-line'), 2000);
            }
          }
          close();
        },
      }, ...result];
    }

    return result;
  }, [commands, query, activeDocument, close]);

  const grouped = useMemo(() => {
    const groups: Record<string, Command[]> = {};
    filtered.forEach((cmd) => {
      if (!groups[cmd.section]) groups[cmd.section] = [];
      groups[cmd.section].push(cmd);
    });
    return groups;
  }, [filtered]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].action();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, filtered, activeIndex]);

  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.querySelector('[data-active="true"]');
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  if (!open) return null;

  let flatIndex = -1;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={close} />
      <div className="fixed top-[20%] left-1/2 -translate-x-1/2 z-50 w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] shadow-2xl overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border)]">
          <Search size={16} className="text-[var(--text-secondary)] flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
            placeholder="Search commands, documents..."
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] placeholder:opacity-50 focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono text-[var(--text-secondary)] bg-[var(--bg-secondary)] border border-[var(--border)]">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[300px] overflow-y-auto scrollbar-thin py-1">
          {filtered.length === 0 && (
            <p className="text-xs text-[var(--text-secondary)] text-center py-6">
              No results found
            </p>
          )}

          {Object.entries(grouped).map(([section, cmds]) => (
            <div key={section}>
              <p className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {section}
              </p>
              {cmds.map((cmd) => {
                flatIndex++;
                const isActive = flatIndex === activeIndex;
                const Icon = cmd.icon;
                return (
                  <button
                    key={cmd.id}
                    data-active={isActive}
                    onClick={cmd.action}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2 text-left transition-colors',
                      isActive
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]',
                    )}
                  >
                    <Icon size={14} className="flex-shrink-0 opacity-60" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{cmd.label}</p>
                      {cmd.description && (
                        <p className="text-[10px] text-[var(--text-secondary)] truncate">{cmd.description}</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--border)] text-[10px] text-[var(--text-secondary)]">
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>ESC Close</span>
        </div>
      </div>
    </>
  );
}
