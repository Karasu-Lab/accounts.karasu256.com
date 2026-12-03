import type { ReactNode } from 'react';

export function HeaderFrame({ leading, title, children }: { leading?: ReactNode; title?: ReactNode; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center border-b border-border bg-background px-4">
      {leading}
      {title}
      {children}
    </header>
  );
}
