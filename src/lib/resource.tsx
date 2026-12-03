'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useReportLoading } from '@/components/settings/loading-context';

export type ResourceState<T> = { status: 'loading' } | { status: 'error' } | { status: 'loaded'; data: T };

interface Entry {
  state: ResourceState<unknown>;
  pending: boolean;
}

type Change = (key: string, change: (entry: Entry) => Entry) => void;

interface ResourceStore {
  entries: ReadonlyMap<string, Entry>;
  change: Change;
  requests: Map<string, number>;
}

const INITIAL_ENTRY: Entry = { state: { status: 'loading' }, pending: true };

const ResourceContext = createContext<ResourceStore | null>(null);

export function ResourceProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<ReadonlyMap<string, Entry>>(new Map());
  const requests = useRef(new Map<string, number>()).current;
  const change = useCallback<Change>((key, apply) => {
    setEntries((prev) => new Map(prev).set(key, apply(prev.get(key) ?? INITIAL_ENTRY)));
  }, []);
  const store = useMemo(() => ({ entries, change, requests }), [entries, change, requests]);

  return <ResourceContext.Provider value={store}>{children}</ResourceContext.Provider>;
}

export function useResource<T>(key: string, load: () => Promise<T>, onError?: (error: unknown) => void) {
  const store = useContext(ResourceContext);
  if (!store) throw new Error('useResource must be used within ResourceProvider');
  const { change, requests } = store;
  const entry = store.entries.get(key) ?? INITIAL_ENTRY;
  useReportLoading(key, entry.pending);

  const callbacks = useRef({ load, onError });
  useEffect(() => {
    callbacks.current = { load, onError };
  });

  const nextRequest = useCallback(() => {
    const request = (requests.get(key) ?? 0) + 1;
    requests.set(key, request);
    return request;
  }, [key, requests]);

  const reload = useCallback(async () => {
    const request = nextRequest();
    change(key, ({ state }) => ({ state: state.status === 'loaded' ? state : { status: 'loading' }, pending: true }));
    try {
      const data = await callbacks.current.load();
      if (requests.get(key) !== request) return;
      change(key, () => ({ state: { status: 'loaded', data }, pending: false }));
    } catch (error) {
      if (requests.get(key) !== request) return;
      change(key, ({ state }) => ({ state: state.status === 'loaded' ? state : { status: 'error' }, pending: false }));
      callbacks.current.onError?.(error);
    }
  }, [key, change, requests, nextRequest]);

  const update = useCallback(
    (apply: (data: T) => T) => {
      nextRequest();
      change(key, ({ state }) => ({
        state: state.status === 'loaded' ? { status: 'loaded', data: apply(state.data as T) } : state,
        pending: false,
      }));
    },
    [key, change, nextRequest]
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return { state: entry.state as ResourceState<T>, reload, update };
}
