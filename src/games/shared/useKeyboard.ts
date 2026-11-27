import { useEffect } from 'react';

export function useKeyboard(
  enabled: boolean,
  onKey: (code: string) => void
) {
  useEffect(() => {
    if (!enabled) {
      return;
    }
    const handler = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      onKey(e.code);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [enabled, onKey]);
}