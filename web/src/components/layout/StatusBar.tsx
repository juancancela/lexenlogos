import { useDocumentStore } from '@/stores/documentStore';
import { wordCount, readingTime } from '@/lib/utils';

export function StatusBar() {
  const { activeDocument, isSaving, lastSavedAt } = useDocumentStore();

  if (!activeDocument) return null;

  const wc = activeDocument.wordCount || wordCount(activeDocument.currentContent);
  const rt = readingTime(wc);

  return (
    <footer className="flex items-center justify-between h-7 px-4 border-t border-[var(--border)] bg-[var(--bg-primary)] text-[10px] text-[var(--text-secondary)]">
      <div className="flex items-center gap-4">
        <span>{wc.toLocaleString()} words</span>
        <span>{rt}</span>
      </div>
      <div className="flex items-center gap-2">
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
    </footer>
  );
}
