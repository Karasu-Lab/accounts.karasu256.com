'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Write = (text: string) => Promise<void>;

const ClipboardContext = createContext<Write | null>(null);

const writeToClipboard: Write = (text) => navigator.clipboard.writeText(text);

export function ClipboardProvider({ children }: { children: ReactNode }) {
  return <ClipboardContext.Provider value={writeToClipboard}>{children}</ClipboardContext.Provider>;
}

export function useClipboard() {
  const write = useContext(ClipboardContext);
  if (!write) throw new Error('useClipboard must be used within ClipboardProvider');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const copy = useCallback(
    async (text: string) => {
      await write(text);
      setCopiedText(text);
    },
    [write]
  );
  const reset = useCallback(() => setCopiedText(null), []);

  return { copy, copiedText, reset };
}
