import { useState, useRef, useEffect, useCallback } from 'react';
import { Settings, Save, Check, X, Sparkles, Mic, MicOff, ChevronDown, Zap, Loader2, Plus, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDocumentStore } from '@/stores/documentStore';
import { useAIStore, type AIMode } from '@/stores/aiStore';
import { useTokenStore } from '@/stores/tokenStore';
import { api } from '@/services/api';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useVoiceInput } from '@/hooks/useVoiceInput';

const AI_MODE_LABELS: Record<AIMode, string> = {
  OBSERVER: 'Observer',
  ADVISOR: 'Advisor',
  COLLABORATOR: 'Collaborator',
  COWRITER: 'Co-writer',
};

function EditableTitle() {
  const { activeDocument, updateTitle } = useDocumentStore();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  if (!activeDocument) return null;

  const startEditing = () => {
    setDraft(activeDocument.title);
    setIsEditing(true);
  };

  const save = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== activeDocument.title) {
      updateTitle(trimmed);
    }
    setIsEditing(false);
  };

  const cancel = () => {
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-1">
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
            if (e.key === 'Escape') cancel();
          }}
          onBlur={save}
          className="text-sm font-medium bg-[var(--bg-secondary)] border border-[var(--accent)] rounded px-2 py-0.5 text-[var(--text-primary)] outline-none w-[240px]"
          maxLength={200}
        />
        <button onClick={save} className="p-0.5 text-green-500 hover:text-green-400" title="Save">
          <Check size={14} />
        </button>
        <button onClick={cancel} className="p-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]" title="Cancel">
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={startEditing}
      className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] truncate max-w-[300px] cursor-text transition-colors border-b border-transparent hover:border-[var(--border)]"
      title="Click to rename"
    >
      {activeDocument.title}
    </button>
  );
}

function AIModeSelector() {
  const { aiMode, setAIMode } = useAIStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors border',
          'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
        )}
      >
        <Sparkles size={12} className="text-[var(--accent)]" />
        {AI_MODE_LABELS[aiMode]}
        <ChevronDown size={12} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 z-50 min-w-[140px] rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] shadow-lg py-1">
          {(Object.keys(AI_MODE_LABELS) as AIMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => { setAIMode(mode); setOpen(false); }}
              className={cn(
                'w-full text-left px-3 py-1.5 text-xs transition-colors',
                aiMode === mode
                  ? 'text-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]',
              )}
            >
              {AI_MODE_LABELS[mode]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TokenBadge() {
  const { balance, fetchBalance } = useTokenStore();

  useEffect(() => {
    fetchBalance();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (balance === null) return null;

  return (
    <div
      className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-secondary)]"
      title={`${balance} tokens remaining`}
    >
      <Zap size={11} className="text-amber-500" />
      {balance.toLocaleString()}
    </div>
  );
}

export function Header() {
  const navigate = useNavigate();
  const { activeDocument, isSaving, saveVersion, createDocument } = useDocumentStore();
  const { fetchBalance } = useTokenStore();
  const { isRecording, isSupported, toggleRecording } = useVoiceInput();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncDone, setSyncDone] = useState(false);

  const handleSync = useCallback(async () => {
    if (!activeDocument || isSyncing) return;
    setIsSyncing(true);
    setSyncDone(false);
    try {
      await saveVersion();
      await api.documents.sync(activeDocument.id);
      await fetchBalance();
      setSyncDone(true);
      setTimeout(() => setSyncDone(false), 2000);
    } catch {
      /* sync errors are non-fatal for now */
    } finally {
      setIsSyncing(false);
    }
  }, [activeDocument, isSyncing, saveVersion, fetchBalance]);

  return (
    <header className="flex items-center justify-between h-12 px-4 border-b border-[var(--border)] bg-[var(--bg-primary)]">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold tracking-tight text-[var(--accent)]">
          lexenlogos
        </span>

        <button
          onClick={() => createDocument()}
          className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors"
          title="New Document"
        >
          <Plus size={18} strokeWidth={2.5} />
        </button>

        {activeDocument && (
          <div className="flex items-center gap-1.5 ml-1">
            <FileText size={14} className="text-[var(--text-secondary)] flex-shrink-0" />
            <EditableTitle />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {activeDocument && (
          <>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                'text-[var(--accent)]',
                syncDone && 'text-green-500',
              )}
              title="Sync with AI"
              onClick={handleSync}
              disabled={isSyncing}
            >
              {isSyncing ? (
                <Loader2 size={14} className="animate-spin" />
              ) : syncDone ? (
                <Check size={14} />
              ) : (
                <Sparkles size={14} />
              )}
              <span className="hidden sm:inline">
                {isSyncing ? 'Syncing…' : syncDone ? 'Synced' : 'Sync'}
              </span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={toggleRecording}
              disabled={!isSupported}
              title={isRecording ? 'Stop recording' : 'Start voice input'}
              className={cn(isRecording && 'text-red-500')}
            >
              {isRecording ? <MicOff size={14} /> : <Mic size={14} />}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => saveVersion()}
              disabled={isSaving || !activeDocument.currentContent}
              title="Save version (Ctrl+S)"
            >
              <Save size={14} />
              <span className="hidden sm:inline">
                {isSaving ? 'Saving...' : 'Save'}
              </span>
            </Button>
          </>
        )}

        <TokenBadge />
        <AIModeSelector />
        <ThemeToggle />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/settings')}
          title="Settings"
        >
          <Settings size={14} />
        </Button>
      </div>
    </header>
  );
}
