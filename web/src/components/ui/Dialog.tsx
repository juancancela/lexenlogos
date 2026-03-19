import { useEffect, useRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}

export function Dialog({ open, onClose, title, children, className }: DialogProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div
        className={cn(
          'w-full max-w-md rounded-xl bg-[var(--bg-editor)] border border-[var(--border)]',
          'shadow-lg p-6 animate-in fade-in',
          className,
        )}
        role="dialog"
        aria-label={title}
      >
        <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">{title}</h2>
        {children}
      </div>
    </div>
  );
}
