'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadSettingsPages } from '@/lib/actions/settings-pages';
import type { SettingsPageInfo } from '@/lib/settings-page';

const SettingsPagesContext = createContext<SettingsPageInfo[]>([]);

export function SettingsPagesProvider({ children }: { children: ReactNode }) {
  const [pages, setPages] = useState<SettingsPageInfo[]>([]);

  useEffect(() => {
    let active = true;
    loadSettingsPages().then((loaded) => {
      if (active) setPages(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  return <SettingsPagesContext.Provider value={pages}>{children}</SettingsPagesContext.Provider>;
}

export function useSettingsPages() {
  return useContext(SettingsPagesContext);
}
