import { useRef, useCallback, useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { useDocumentStore } from '@/stores/documentStore';
import { importFile } from '@/lib/import';

export function ImportButton() {
  const { createDocument, updateContent } = useDocumentStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const result = await importFile(file);
      await createDocument(result.title, 'note');
      await updateContent(result.content);
    } catch (err: any) {
      alert(err.message || 'Failed to import file');
    } finally {
      setIsImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }, [createDocument, updateContent]);

  return (
    <>
      <button
        onClick={() => fileRef.current?.click()}
        disabled={isImporting}
        className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors disabled:opacity-50"
        title="Import document"
      >
        {isImporting ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
        Import
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".md,.markdown,.txt,.html,.htm"
        onChange={handleFileChange}
        className="hidden"
      />
    </>
  );
}
