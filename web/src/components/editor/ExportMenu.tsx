import { useState, useRef, useEffect } from 'react';
import { Download, FileText, FileCode, File, Printer, ChevronDown } from 'lucide-react';
import { useDocumentStore } from '@/stores/documentStore';
import { exportAsMarkdown, exportAsText, exportAsHtml, exportAsPdf } from '@/lib/export';

export function ExportMenu() {
  const { activeDocument } = useDocumentStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!activeDocument) return null;

  const items = [
    { icon: FileText, label: 'Markdown (.md)', action: () => exportAsMarkdown(activeDocument.title, activeDocument.currentContent || '') },
    { icon: File, label: 'Plain Text (.txt)', action: () => exportAsText(activeDocument.title, activeDocument.currentContent || '') },
    { icon: FileCode, label: 'HTML (.html)', action: () => exportAsHtml(activeDocument.title, activeDocument.currentContent || '') },
    { icon: Printer, label: 'Print / PDF', action: () => exportAsPdf(activeDocument.title) },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
        title="Export document"
      >
        <Download size={13} />
        Export
        <ChevronDown size={10} />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 mb-1 z-50 min-w-[170px] rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] shadow-lg py-1">
          {items.map(({ icon: Icon, label, action }) => (
            <button
              key={label}
              onClick={() => { action(); setOpen(false); }}
              className="w-full text-left flex items-center gap-2 px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
