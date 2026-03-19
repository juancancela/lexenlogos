import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useDocumentStore } from '@/stores/documentStore';
import { DOC_TYPE_LABELS } from '@lexenlogos/shared';

interface CreateDialogProps {
  open: boolean;
  onClose: () => void;
}

const docTypes = Object.entries(DOC_TYPE_LABELS);

export function CreateDialog({ open, onClose }: CreateDialogProps) {
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('NOTE');
  const { createDocument } = useDocumentStore();

  const handleCreate = async () => {
    await createDocument(title || 'Untitled', docType);
    setTitle('');
    setDocType('NOTE');
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title="New Document">
      <div className="space-y-4">
        <Input
          id="doc-title"
          label="Title"
          placeholder="Untitled"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
          onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); }}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[var(--text-secondary)]">Type</label>
          <div className="grid grid-cols-3 gap-1.5">
            {docTypes.map(([value, label]) => (
              <button
                key={value}
                onClick={() => setDocType(value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  docType === value
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border)] hover:border-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={handleCreate}>Create</Button>
        </div>
      </div>
    </Dialog>
  );
}
