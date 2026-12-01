'use client';

import { SessionSourceProvider } from '@/components/session-source-provider';
import { useClientConfig } from '@/lib/client-config';
import { SettingsShell } from './shell';

export function SettingsLayoutClient({ children }: { children: React.ReactNode }) {
  const config = useClientConfig();
  return (
    <SessionSourceProvider>
      <SettingsShell appUrl={config.rootAppUrl} initialUser={null}>
        {children}
      </SettingsShell>
    </SessionSourceProvider>
  );
}
