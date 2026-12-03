'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { clientConfigSchema, type ClientConfig } from '@/config/client';

const ClientConfigContext = createContext<ClientConfig | null>(null);

let clientConfigPromise: Promise<ClientConfig> | null = null;

/** Fetches `GET /api/config/client` once and validates the response against {@link clientConfigSchema}. */
function loadClientConfig(): Promise<ClientConfig> {
  clientConfigPromise ??= fetch('/api/config/client')
    .then(async (response) => {
      if (!response.ok) throw new Error(`Failed to load the client configuration: ${response.status}`);
      return clientConfigSchema.parse(await response.json());
    })
    .catch((error: unknown) => {
      clientConfigPromise = null;
      throw error;
    });
  return clientConfigPromise;
}

type ClientConfigState = { status: 'loading' } | { status: 'loaded'; config: ClientConfig } | { status: 'error'; error: Error };

/** Loads the client configuration and renders `children` once it has been fetched and validated, `fallback` until then. */
export function ClientConfigProvider({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const [state, setState] = useState<ClientConfigState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    loadClientConfig()
      .then((config) => {
        if (!cancelled) setState({ status: 'loaded', config });
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ status: 'error', error: error instanceof Error ? error : new Error(String(error)) });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === 'error') throw state.error;
  if (state.status === 'loading') return fallback;

  return <ClientConfigContext.Provider value={state.config}>{children}</ClientConfigContext.Provider>;
}

/** Returns the validated client configuration; the only way client code reads configuration. */
export function useClientConfig(): ClientConfig {
  const config = useContext(ClientConfigContext);
  if (!config) throw new Error('useClientConfig must be used within ClientConfigProvider');
  return config;
}
