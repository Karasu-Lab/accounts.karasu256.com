'use client';

import { createContext, useContext, type ReactNode } from 'react';

export type Load<TItem> = (item: TItem) => Promise<TItem>;

export type Save<TItem, TValues, TSaved = TItem> = (values: TValues, item?: TItem) => Promise<TSaved>;

export interface Store<TItem, TValues, TSaved = TItem> {
  load: Load<TItem>;
  save: Save<TItem, TValues, TSaved>;
}

export function createStoreContext<TItem, TValues, TSaved = TItem>() {
  const Context = createContext<Store<TItem, TValues, TSaved> | null>(null);

  function Provider({ store, children }: { store: Store<TItem, TValues, TSaved>; children: ReactNode }) {
    return <Context.Provider value={store}>{children}</Context.Provider>;
  }

  function useStore(): Store<TItem, TValues, TSaved> {
    const store = useContext(Context);
    if (!store) throw new Error('useStore must be used within its Provider');
    return store;
  }

  return { Provider, useStore };
}
