import { useCallback, useEffect, useRef, useState } from 'react';
import { FileText, Search, Trash2, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';
import { useDocumentStore } from '@/stores/documentStore';
import { AIChatPanel } from '@/components/ai/AIChatPanel';
import { timeAgo, cn } from '@/lib/utils';
import { DOC_TYPE_LABELS } from '@lexenlogos/shared';

const MIN_RATIO = 0.2;
const MAX_RATIO = 0.8;
const HEADER_HEIGHT = 32;
const DIVIDER_HEIGHT = 6;

function clampRatio(ratio: number) {
  return Math.min(MAX_RATIO, Math.max(MIN_RATIO, ratio));
}

export function Sidebar() {
  const { documents, activeDocument, fetchDocuments, openDocument, archiveDocument } = useDocumentStore();
  const [search, setSearch] = useState('');
  const [docsCollapsed, setDocsCollapsed] = useState(false);
  const [chatCollapsed, setChatCollapsed] = useState(false);
  const [splitRatio, setSplitRatio] = useState(0.4);

  const sidebarRef = useRef<HTMLElement>(null);
  const isDragging = useRef(false);

  useEffect(() => {
    fetchDocuments();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (documents.length <= 1 && !docsCollapsed) {
      setSplitRatio(0.25);
    }
  }, [documents.length, docsCollapsed]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (docsCollapsed || chatCollapsed) return;
    e.preventDefault();
    isDragging.current = true;

    const startY = e.clientY;
    const sidebar = sidebarRef.current;
    if (!sidebar) return;

    const sidebarRect = sidebar.getBoundingClientRect();
    const sidebarHeight = sidebarRect.height;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isDragging.current) return;
      const offsetY = moveEvent.clientY - sidebarRect.top;
      const newRatio = clampRatio(offsetY / sidebarHeight);
      setSplitRatio(newRatio);
    };

    const handleMouseUp = () => {
      isDragging.current = false;
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [docsCollapsed, chatCollapsed]);

  const filtered = documents.filter((d) =>
    d.title.toLowerCase().includes(search.toLowerCase()),
  );

  const bothExpanded = !docsCollapsed && !chatCollapsed;

  const docsStyle: React.CSSProperties = docsCollapsed
    ? { height: HEADER_HEIGHT, flexShrink: 0, flexGrow: 0 }
    : chatCollapsed
      ? { flex: 1, minHeight: 80 }
      : { height: `calc(${splitRatio * 100}% - ${DIVIDER_HEIGHT / 2}px)`, minHeight: 80 };

  const chatStyle: React.CSSProperties = chatCollapsed
    ? { height: HEADER_HEIGHT, flexShrink: 0, flexGrow: 0 }
    : docsCollapsed
      ? { flex: 1, minHeight: 80 }
      : { height: `calc(${(1 - splitRatio) * 100}% - ${DIVIDER_HEIGHT / 2}px)`, minHeight: 80 };

  return (
    <>
      <aside
        ref={sidebarRef}
        className="w-72 flex-shrink-0 border-r border-[var(--border)] bg-[var(--bg-secondary)] flex flex-col h-full overflow-hidden"
      >
        {/* Documents section */}
        <div className="flex flex-col overflow-hidden" style={docsStyle}>
          <button
            onClick={() => setDocsCollapsed(!docsCollapsed)}
            className="flex items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
          >
            Documents
            {docsCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>

          {!docsCollapsed && (
            <>
              <div className="px-3 space-y-2 flex-shrink-0">
                <div className="relative">
                  <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-editor)] pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] placeholder:opacity-50 focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 pb-2 mt-1">
                {filtered.length === 0 && (
                  <p className="text-xs text-[var(--text-secondary)] text-center py-8 px-4">
                    {documents.length === 0
                      ? 'No documents yet. Create your first one!'
                      : 'No matches found.'}
                  </p>
                )}
                {filtered.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => openDocument(doc.id)}
                    className={cn(
                      'w-full text-left rounded-lg px-3 py-2.5 mb-0.5 group transition-colors duration-100',
                      activeDocument?.id === doc.id
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'hover:bg-[var(--bg-primary)] text-[var(--text-primary)]',
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <FileText size={14} className="mt-0.5 flex-shrink-0 opacity-50" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{doc.title}</p>
                        <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                          {DOC_TYPE_LABELS[doc.docType] || doc.docType} · {timeAgo(doc.updatedAt)}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Archive this document?')) archiveDocument(doc.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-[var(--text-secondary)] hover:text-red-500 transition-all"
                        title="Archive"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </button>
                ))}
              </nav>
            </>
          )}
        </div>

        {/* Drag divider */}
        <div
          onMouseDown={handleMouseDown}
          className={cn(
            'relative flex-shrink-0 group',
            bothExpanded ? 'cursor-row-resize' : '',
          )}
          style={{ height: DIVIDER_HEIGHT }}
        >
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-[var(--border)]" />
          {bothExpanded && (
            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 h-[3px] rounded-full bg-transparent group-hover:bg-[var(--text-secondary)] opacity-0 group-hover:opacity-30 transition-opacity" />
          )}
        </div>

        {/* AI Chat section */}
        <div className="flex flex-col overflow-hidden" style={chatStyle}>
          <button
            onClick={() => setChatCollapsed(!chatCollapsed)}
            className="flex items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
          >
            <span className="flex items-center gap-1.5">
              <MessageSquare size={12} />
              AI Chat
            </span>
            {chatCollapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {!chatCollapsed && (
            <div className="flex-1 overflow-hidden min-h-0">
              <AIChatPanel />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
