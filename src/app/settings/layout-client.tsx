'use client';

import { SessionSourceProvider } from '@/components/session-source-provider';
import { useClientConfig } from '@/lib/client-config';
import { SettingsShell } from './shell';

export function SettingsLayoutClient({ children, title }: { children: React.ReactNode; title: React.ReactNode }) {
  const config = useClientConfig();
  return (
    <SessionSourceProvider>
      <SettingsShell appUrl={config.rootAppUrl} initialUser={null} title={title}>
        {children}
      </SettingsShell>
    </SessionSourceProvider>
  );
}
