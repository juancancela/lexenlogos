import { useEffect, useRef, useCallback } from 'react';

export function useAutoSave(
  content: string | null | undefined,
  onSave: (content: string) => Promise<void>,
  intervalMs = 2000,
) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string | null>(null);
  const savingRef = useRef(false);

  const save = useCallback(async () => {
    if (!content || savingRef.current || content === lastSavedRef.current) return;
    savingRef.current = true;
    try {
      await onSave(content);
      lastSavedRef.current = content;
    } finally {
      savingRef.current = false;
    }
  }, [content, onSave]);

  useEffect(() => {
    if (!content || content === lastSavedRef.current) return;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(save, intervalMs);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [content, save, intervalMs]);

  useEffect(() => {
    if (content) lastSavedRef.current = content;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { saveNow: save };
}
