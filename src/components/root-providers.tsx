'use client';

import type { ReactNode } from 'react';
import { R2StorageProvider, Toaster } from '@karasu-lab/ui';
import { ClientConfigProvider, useClientConfig } from '@/lib/client-config';
import { AuthClientProvider } from '@/lib/auth/client';
import { ClipboardProvider } from '@/lib/clipboard';

function ConfiguredProviders({ children }: { children: ReactNode }) {
  const config = useClientConfig();
  return (
    <AuthClientProvider config={config}>
      <R2StorageProvider imageApiUrl={config.cdnUrl}>
        {children}
        <Toaster />
      </R2StorageProvider>
    </AuthClientProvider>
  );
}

export function RootProviders({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <ClientConfigProvider fallback={fallback}>
      <ClipboardProvider>
        <ConfiguredProviders>{children}</ConfiguredProviders>
      </ClipboardProvider>
    </ClientConfigProvider>
  );
}
