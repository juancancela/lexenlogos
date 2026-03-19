import { Wand2, Focus } from 'lucide-react';
import { useDocumentStore } from '@/stores/documentStore';
import { wordCount, readingTime } from '@/lib/utils';
import { ExportMenu } from '@/components/editor/ExportMenu';
import { ImportButton } from '@/components/editor/ImportButton';
import { cn } from '@/lib/utils';
import { useFocusStore } from '@/stores/focusStore';

export function BottomBar() {
  const { activeDocument, isSaving, lastSavedAt } = useDocumentStore();
  const { toggleFocus, isFocused } = useFocusStore();

  if (!activeDocument) return null;

  const wc = activeDocument.wordCount || wordCount(activeDocument.currentContent);
  const rt = readingTime(wc);

  return (
    <footer className="bottom-bar flex items-center justify-between h-8 px-4 border-t border-[var(--border)] bg-[var(--bg-primary)] text-[10px] text-[var(--text-secondary)]">
      <div className="flex items-center gap-4">
        <span>{wc.toLocaleString()} words</span>
        <span>{rt}</span>
        {isSaving && (
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            Saving...
          </span>
        )}
        {!isSaving && lastSavedAt && (
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            Saved
          </span>
        )}
      </div>

      <div className="flex items-center gap-1">
        <ExportMenu />
        <span className="w-px h-3 bg-[var(--border)]" />
        <ImportButton />
        <span className="w-px h-3 bg-[var(--border)]" />
        <button
          onClick={toggleFocus}
          className={cn(
            'flex items-center gap-1 px-2 py-0.5 rounded text-[10px] transition-colors',
            isFocused
              ? 'text-[var(--accent)] bg-[var(--accent-soft)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]',
          )}
          title="Focus Mode — distraction-free writing"
        >
          <Focus size={11} />
          Focus
        </button>
      </div>
    </footer>
  );
}
