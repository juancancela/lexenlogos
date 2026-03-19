import { useEffect, useState, useCallback } from 'react';
import {
  StickyNote, Eye, EyeOff, CheckCircle, RotateCcw, Trash2,
  ChevronDown, ChevronRight, ThumbsUp, ThumbsDown, RefreshCw,
  Loader2, Zap, XCircle, Play,
} from 'lucide-react';
import { useNoteStore, type DocumentNote } from '@/stores/noteStore';
import { useDocumentStore } from '@/stores/documentStore';
import { useEditorStore } from '@/stores/editorStore';
import { api } from '@/services/api';
import { cn } from '@/lib/utils';

type AiStatus = 'pending' | 'in_progress' | 'completed' | 'error';

interface NoteMetadata {
  command?: string;
  commandLabel?: string;
  aiStatus?: AiStatus;
  lineNumber?: number | null;
  labelId?: string;
  resultLength?: number;
  liked?: boolean;
  disliked?: boolean;
  selectedText?: string;
  resultText?: string;
}

function parseMeta(note: DocumentNote): NoteMetadata {
  return (note.metadata ?? {}) as NoteMetadata;
}

function isAiCommandNote(note: DocumentNote): boolean {
  return note.source === 'AI_COMMAND';
}

function stripHtml(html: string): string {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || html;
}

function removeHighlightForLabel(labelId: string | undefined) {
  if (!labelId) return;
  const editor = useEditorStore.getState().editor;
  if (!editor) return;

  const marks = editor.view.dom.querySelectorAll(`mark[data-note-label="${labelId}"]`);
  if (marks.length === 0) return;

  marks.forEach((mark) => {
    const parent = mark.parentNode;
    if (parent) {
      while (mark.firstChild) {
        parent.insertBefore(mark.firstChild, mark);
      }
      parent.removeChild(mark);
    }
  });
}

function isActiveItem(note: DocumentNote): boolean {
  const meta = parseMeta(note);
  const aiStatus = meta.aiStatus;
  return (
    note.status !== 'RESOLVED' &&
    (aiStatus === 'pending' || aiStatus === 'in_progress' || aiStatus === 'error')
  );
}

export function NotesBar() {
  const { notes, showHidden, hoveredLabelId, fetchNotes, updateNoteStatus, deleteNote, toggleShowHidden } = useNoteStore();
  const { activeDocument } = useDocumentStore();

  useEffect(() => {
    if (activeDocument?.id) {
      fetchNotes(activeDocument.id);
    }
  }, [activeDocument?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const visible = notes
    .filter((n) => showHidden || n.status !== 'HIDDEN')
    .sort((a, b) => a.anchorFrom - b.anchorFrom);

  const activeItems = visible.filter((n) => isAiCommandNote(n) && isActiveItem(n));
  const doneItems = visible.filter((n) => !isAiCommandNote(n) || !isActiveItem(n));

  const handleDeleteWithHighlight = useCallback((note: DocumentNote) => {
    const meta = parseMeta(note);
    removeHighlightForLabel(meta.labelId);
    deleteNote(note.id);
  }, [deleteNote]);

  const handleHideWithHighlight = useCallback((note: DocumentNote) => {
    const meta = parseMeta(note);
    removeHighlightForLabel(meta.labelId);
    updateNoteStatus(note.id, 'HIDDEN');
  }, [updateNoteStatus]);

  return (
    <aside className="w-[280px] flex-shrink-0 border-r border-[var(--border)] bg-[var(--bg-secondary)] flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)]">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          <StickyNote size={12} />
          Suggestions
          {visible.length > 0 && (
            <span className="ml-1 text-[10px] font-normal opacity-60">({visible.length})</span>
          )}
        </div>
        <button
          onClick={toggleShowHidden}
          className={cn(
            'p-1 rounded-md transition-colors',
            showHidden
              ? 'text-[var(--accent)] bg-[var(--accent-soft)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)]',
          )}
          title={showHidden ? 'Hide hidden suggestions' : 'Show hidden suggestions'}
        >
          {showHidden ? <Eye size={14} /> : <EyeOff size={14} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin px-2 py-2 space-y-1.5">
        {visible.length === 0 && (
          <p className="text-[10px] text-[var(--text-secondary)] text-center py-8 px-2">
            No suggestions yet. Select text and run an AI command to create one.
          </p>
        )}

        {/* Active section: pending, in_progress, error */}
        {activeItems.length > 0 && (
          <>
            <p className="text-[8px] font-bold uppercase tracking-widest text-[var(--text-secondary)] opacity-50 px-1 pt-1">Queue</p>
            {activeItems.map((note) => (
              <AiCommandCard
                key={note.id}
                note={note}
                forceExpanded={!!hoveredLabelId && parseMeta(note).labelId === hoveredLabelId}
                onHide={() => handleHideWithHighlight(note)}
                onDelete={() => handleDeleteWithHighlight(note)}
              />
            ))}
          </>
        )}

        {/* Completed / resolved / non-AI section */}
        {doneItems.length > 0 && (
          <>
            {activeItems.length > 0 && (
              <div className="border-t border-[var(--border)]/50 my-1.5" />
            )}
            <p className="text-[8px] font-bold uppercase tracking-widest text-[var(--text-secondary)] opacity-50 px-1 pt-1">Completed</p>
            {doneItems.map((note) =>
              isAiCommandNote(note) ? (
                <AiCommandCard
                  key={note.id}
                  note={note}
                  forceExpanded={!!hoveredLabelId && parseMeta(note).labelId === hoveredLabelId}
                  onHide={() => handleHideWithHighlight(note)}
                  onDelete={() => handleDeleteWithHighlight(note)}
                />
              ) : (
                <NoteCard
                  key={note.id}
                  note={note}
                  onResolve={() => updateNoteStatus(note.id, 'RESOLVED')}
                  onHide={() => handleHideWithHighlight(note)}
                  onReopen={() => updateNoteStatus(note.id, 'ACTIVE')}
                  onDelete={() => handleDeleteWithHighlight(note)}
                />
              ),
            )}
          </>
        )}
      </div>
    </aside>
  );
}

/* ── AI Command Note Card ──────────────────────────── */

interface AiCommandCardProps {
  note: DocumentNote;
  onHide: () => void;
  onDelete: () => void;
  forceExpanded?: boolean;
}

function AiCommandCard({ note, onHide, onDelete, forceExpanded }: AiCommandCardProps) {
  const [expanded, setExpanded] = useState(false);
  const meta = parseMeta(note);
  const isExpanded = expanded || !!forceExpanded;
  const { updateNote } = useNoteStore();
  const { activeDocument } = useDocumentStore();
  const editor = useEditorStore((s) => s.editor);

  const aiStatus: AiStatus = (meta.aiStatus as AiStatus) ?? 'completed';
  const commandLabel = meta.commandLabel ?? meta.command ?? 'AI';
  const lineNum = meta.lineNumber;

  const statusConfig: Record<AiStatus, { label: string; className: string; icon: typeof Loader2 }> = {
    pending: {
      label: 'Ready',
      className: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
      icon: Play,
    },
    in_progress: {
      label: 'Running',
      className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
      icon: Loader2,
    },
    completed: {
      label: 'Done',
      className: 'bg-green-500/15 text-green-600 dark:text-green-400',
      icon: CheckCircle,
    },
    error: {
      label: 'Failed',
      className: 'bg-red-500/15 text-red-600 dark:text-red-400',
      icon: XCircle,
    },
  };

  const status = statusConfig[aiStatus];
  const StatusIcon = status.icon;

  const scrollToLine = () => {
    if (!lineNum) return;
    const editorEl = document.querySelector('.tiptap-editor');
    if (!editorEl) return;
    const blocks = editorEl.querySelectorAll(':scope > *');
    const idx = Math.min(lineNum - 1, blocks.length - 1);
    const block = blocks[idx];
    if (block) {
      block.scrollIntoView({ behavior: 'smooth', block: 'center' });
      block.classList.add('is-current-line');
      setTimeout(() => block.classList.remove('is-current-line'), 2000);
    }
  };

  const handleRun = useCallback(async () => {
    if (!activeDocument?.id || !editor) return;

    await updateNote(note.id, {
      content: `Running ${commandLabel}…`,
      metadata: { ...meta, aiStatus: 'in_progress' },
    });

    const selectedText = meta.selectedText || note.anchorText || '';
    const plainContent = editor.state.doc.textContent;

    try {
      const res = await api.ai.command({
        documentId: activeDocument.id,
        command: meta.command!,
        selectedText,
        fullContent: plainContent.slice(0, 6000),
      });

      const resultText = (res.data as { text?: string } | undefined)?.text || '';
      const cleanResult = stripHtml(resultText);

      await updateNote(note.id, {
        content: cleanResult,
        metadata: {
          ...meta,
          aiStatus: 'completed',
          resultText: cleanResult,
          resultLength: cleanResult.length,
        },
      });
    } catch {
      await updateNote(note.id, {
        content: `${commandLabel} failed. Click Retry.`,
        metadata: { ...meta, aiStatus: 'error' },
      });
    }
  }, [activeDocument?.id, editor, note, meta, commandLabel, updateNote]);

  const handleApply = useCallback(() => {
    if (!editor || !meta.resultText) return;

    const command = meta.command || '';
    const isReplace = ['rewrite', 'formal', 'casual'].includes(command);

    removeHighlightForLabel(meta.labelId);

    const from = note.anchorFrom;
    const to = note.anchorTo;
    const clampedTo = Math.min(to, editor.state.doc.content.size);
    const clampedFrom = Math.min(from, clampedTo);

    if (isReplace) {
      editor.chain().focus()
        .setTextSelection({ from: clampedFrom, to: clampedTo })
        .deleteSelection()
        .insertContent(meta.resultText)
        .run();
    } else {
      editor.chain().focus()
        .setTextSelection({ from: clampedTo, to: clampedTo })
        .insertContent(`\n\n${meta.resultText}`)
        .run();
    }

    updateNote(note.id, {
      metadata: { ...meta, aiStatus: 'completed' },
      status: 'RESOLVED',
    });
  }, [editor, note, meta, updateNote]);

  const handleRegenerate = useCallback(async () => {
    await updateNote(note.id, {
      content: '',
      metadata: { ...meta, aiStatus: 'pending', resultText: undefined, resultLength: undefined },
    });
  }, [note.id, meta, updateNote]);

  const handleLike = async () => {
    await updateNote(note.id, {
      metadata: { ...meta, liked: !meta.liked, disliked: false },
    });
  };

  const handleDislike = async () => {
    await updateNote(note.id, {
      metadata: { ...meta, disliked: !meta.disliked, liked: false },
    });
  };

  const noteColor = note.color || '#6366F1';

  return (
    <div
      className={cn(
        'rounded-lg border overflow-hidden transition-all',
        note.status === 'HIDDEN' && 'opacity-50',
        forceExpanded && 'ring-1 ring-offset-1 ring-offset-[var(--bg-secondary)]',
      )}
      style={{
        borderColor: aiStatus === 'error'
          ? 'rgba(239,68,68,0.3)'
          : `${noteColor}30`,
        backgroundColor: aiStatus === 'error'
          ? 'rgba(239,68,68,0.05)'
          : `${noteColor}${forceExpanded ? '15' : '08'}`,
        ...(forceExpanded ? { '--tw-ring-color': noteColor + '50' } as React.CSSProperties : {}),
      }}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center gap-2 px-2.5 py-2 text-left hover:bg-[var(--bg-secondary)]/50 transition-colors"
      >
        <div className="w-1 self-stretch rounded-full flex-shrink-0" style={{ backgroundColor: noteColor }} />
        <Zap size={12} className="flex-shrink-0" style={{ color: noteColor }} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[var(--text-primary)] truncate">
              {commandLabel}
            </span>
            {lineNum && (
              <span
                className="text-[9px] px-1 py-0.5 rounded bg-[var(--bg-secondary)] text-[var(--text-secondary)] cursor-pointer hover:text-[var(--accent)]"
                onClick={(e) => { e.stopPropagation(); scrollToLine(); }}
                title={`Go to line ${lineNum}`}
              >
                L{lineNum}
              </span>
            )}
          </div>
          {note.anchorText && (
            <p className="text-[10px] text-[var(--text-secondary)] truncate mt-0.5">
              &ldquo;{note.anchorText.length > 80 ? note.anchorText.slice(0, 80) + '…' : note.anchorText}&rdquo;
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <span className={cn('inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-medium', status.className)}>
            <StatusIcon size={9} className={aiStatus === 'in_progress' ? 'animate-spin' : ''} />
            {status.label}
          </span>
          {isExpanded ? <ChevronDown size={12} className="text-[var(--text-secondary)]" /> : <ChevronRight size={12} className="text-[var(--text-secondary)]" />}
        </div>
      </button>

      {/* Expanded body */}
      {isExpanded && (
        <div className="px-3 pb-2.5 pt-0.5 border-t border-[var(--border)]/50">
          {/* Selected text */}
          {note.anchorText && (
            <div className="mb-2">
              <p className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">Original text</p>
              <p className="text-[11px] text-[var(--text-primary)] leading-relaxed bg-[var(--bg-secondary)] rounded px-2 py-1.5 border-l-2 max-h-[80px] overflow-y-auto scrollbar-thin whitespace-pre-wrap" style={{ borderColor: noteColor }}>
                {note.anchorText.length > 300 ? note.anchorText.slice(0, 300) + '…' : note.anchorText}
              </p>
            </div>
          )}

          {/* Pending — Run button */}
          {aiStatus === 'pending' && (
            <button
              onClick={(e) => { e.stopPropagation(); handleRun(); }}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-md text-xs font-medium transition-colors text-white"
              style={{ backgroundColor: noteColor }}
            >
              <Play size={13} />
              Run {commandLabel}
            </button>
          )}

          {/* In progress */}
          {aiStatus === 'in_progress' && (
            <div className="flex items-center gap-2 py-2.5 text-[11px] text-amber-600 dark:text-amber-400">
              <Loader2 size={13} className="animate-spin" />
              Processing {commandLabel}…
            </div>
          )}

          {/* Result — completed with resultText */}
          {aiStatus === 'completed' && meta.resultText && (
            <div className="mb-2">
              <p className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">Result</p>
              <p className="text-[11px] text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap max-h-[140px] overflow-y-auto scrollbar-thin bg-[var(--bg-editor)] rounded px-2 py-1.5 border-l-2 border-green-500/50">
                {meta.resultText.length > 600 ? meta.resultText.slice(0, 600) + '…' : meta.resultText}
              </p>
            </div>
          )}

          {/* Completed without resultText (legacy notes) */}
          {aiStatus === 'completed' && !meta.resultText && note.content && (
            <div className="mb-2">
              <p className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1">Result</p>
              <p className="text-[11px] text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap max-h-[100px] overflow-y-auto scrollbar-thin">
                {stripHtml(note.content).slice(0, 400)}
              </p>
            </div>
          )}

          {/* Error */}
          {aiStatus === 'error' && (
            <p className="text-[11px] text-red-500 py-1 mb-2">{note.content}</p>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-1.5 pt-1.5 border-t border-[var(--border)]/50">
            {/* Completed with result, not yet applied */}
            {aiStatus === 'completed' && meta.resultText && note.status !== 'RESOLVED' && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); handleApply(); }}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[10px] font-medium text-white transition-colors"
                  style={{ backgroundColor: noteColor }}
                  title="Apply to editor"
                >
                  <CheckCircle size={11} />
                  Apply
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleRegenerate(); }}
                  className="flex items-center gap-1 px-2 py-1.5 rounded-md text-[10px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-primary)] transition-colors"
                  title="Regenerate"
                >
                  <RefreshCw size={11} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onHide(); }}
                  className="flex items-center gap-1 px-2 py-1.5 rounded-md text-[10px] font-medium text-[var(--text-secondary)] hover:text-red-500 bg-[var(--bg-secondary)] hover:bg-red-500/10 transition-colors"
                  title="Discard"
                >
                  <EyeOff size={11} />
                </button>
              </>
            )}

            {/* Error: Retry + Discard */}
            {aiStatus === 'error' && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); handleRegenerate(); }}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[10px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-primary)] transition-colors"
                  title="Retry"
                >
                  <RefreshCw size={11} />
                  Retry
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onHide(); }}
                  className="flex items-center gap-1 px-2 py-1.5 rounded-md text-[10px] font-medium text-[var(--text-secondary)] hover:text-red-500 bg-[var(--bg-secondary)] hover:bg-red-500/10 transition-colors"
                  title="Discard"
                >
                  <EyeOff size={11} />
                </button>
              </>
            )}

            {/* Resolved / applied */}
            {note.status === 'RESOLVED' && (
              <div className="flex items-center gap-1 w-full">
                <span className="text-[9px] font-medium text-green-600 dark:text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded">Applied</span>
                <div className="flex-1" />
                <button onClick={handleLike} className={cn('p-1 rounded transition-colors', meta.liked ? 'text-green-500 bg-green-500/10' : 'text-[var(--text-secondary)] hover:text-green-500')} title="Helpful">
                  <ThumbsUp size={11} />
                </button>
                <button onClick={handleDislike} className={cn('p-1 rounded transition-colors', meta.disliked ? 'text-red-500 bg-red-500/10' : 'text-[var(--text-secondary)] hover:text-red-500')} title="Not helpful">
                  <ThumbsDown size={11} />
                </button>
                <button onClick={() => { if (confirm('Delete permanently?')) onDelete(); }} className="p-1 rounded text-[var(--text-secondary)] hover:text-red-500 transition-colors" title="Delete">
                  <Trash2 size={11} />
                </button>
              </div>
            )}

            {/* Pending: just discard */}
            {aiStatus === 'pending' && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                className="ml-auto flex items-center gap-1 px-2 py-1 rounded-md text-[10px] text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 transition-colors"
                title="Remove"
              >
                <Trash2 size={11} />
              </button>
            )}

            {/* Legacy completed without resultText and not resolved — fallback actions */}
            {aiStatus === 'completed' && !meta.resultText && note.status !== 'RESOLVED' && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); onHide(); }}
                  className="flex items-center gap-1 px-2 py-1.5 rounded-md text-[10px] font-medium text-[var(--text-secondary)] hover:text-red-500 bg-[var(--bg-secondary)] hover:bg-red-500/10 transition-colors"
                  title="Discard"
                >
                  <EyeOff size={11} />
                  Discard
                </button>
                <button
                  onClick={() => { if (confirm('Delete permanently?')) onDelete(); }}
                  className="flex items-center gap-1 px-2 py-1.5 rounded-md text-[10px] font-medium text-[var(--text-secondary)] hover:text-red-500 bg-[var(--bg-secondary)] hover:bg-red-500/10 transition-colors"
                  title="Delete"
                >
                  <Trash2 size={11} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Generic Note Card (non-AI) ───────────────────── */

interface NoteCardProps {
  note: DocumentNote;
  onResolve: () => void;
  onHide: () => void;
  onReopen: () => void;
  onDelete: () => void;
}

function NoteCard({ note, onResolve, onHide, onReopen, onDelete }: NoteCardProps) {
  const [expanded, setExpanded] = useState(note.status === 'ACTIVE');

  const statusColors: Record<string, string> = {
    ACTIVE: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
    RESOLVED: 'bg-green-500/15 text-green-600 dark:text-green-400',
    HIDDEN: 'bg-gray-500/15 text-gray-500',
  };

  const colorIndicator = note.color || 'var(--accent)';

  return (
    <div
      className={cn(
        'rounded-lg border border-[var(--border)] bg-[var(--bg-editor)] overflow-hidden transition-colors',
        note.status === 'HIDDEN' && 'opacity-50',
      )}
    >
      <div className="flex items-start gap-2 px-2.5 py-2">
        <div className="w-1 h-full min-h-[20px] rounded-full flex-shrink-0" style={{ backgroundColor: colorIndicator }} />
        <div className="flex-1 min-w-0">
          {note.anchorText && (
            <p className="text-[10px] italic text-[var(--text-secondary)] mb-1 truncate border-l-2 border-[var(--border)] pl-1.5">
              &ldquo;{note.anchorText}&rdquo;
            </p>
          )}

          {note.status === 'RESOLVED' && !expanded ? (
            <button
              onClick={() => setExpanded(true)}
              className="flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ChevronRight size={12} />
              <span className="truncate">{note.content.split('\n')[0]}</span>
            </button>
          ) : (
            <>
              {note.status === 'RESOLVED' && (
                <button
                  onClick={() => setExpanded(false)}
                  className="flex items-center gap-1 text-[10px] text-[var(--text-secondary)] mb-1"
                >
                  <ChevronDown size={10} /> collapse
                </button>
              )}
              <p className="text-xs text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
                {note.content}
              </p>
            </>
          )}

          <div className="flex items-center gap-1.5 mt-2">
            <span className={cn('px-1.5 py-0.5 rounded text-[9px] font-medium', statusColors[note.status])}>
              {note.status}
            </span>
            <div className="flex-1" />
            {note.status === 'ACTIVE' && (
              <>
                <button onClick={onResolve} className="p-0.5 text-green-500 hover:text-green-400 transition-colors" title="Resolve"><CheckCircle size={12} /></button>
                <button onClick={onHide} className="p-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" title="Hide"><EyeOff size={12} /></button>
              </>
            )}
            {note.status === 'RESOLVED' && (
              <>
                <button onClick={onReopen} className="p-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" title="Reopen"><RotateCcw size={12} /></button>
                <button onClick={onHide} className="p-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" title="Hide"><EyeOff size={12} /></button>
              </>
            )}
            {note.status === 'HIDDEN' && (
              <button onClick={onReopen} className="p-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" title="Unhide"><Eye size={12} /></button>
            )}
            <button onClick={() => { if (confirm('Delete this note?')) onDelete(); }} className="p-0.5 text-[var(--text-secondary)] hover:text-red-500 transition-colors" title="Delete"><Trash2 size={12} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
