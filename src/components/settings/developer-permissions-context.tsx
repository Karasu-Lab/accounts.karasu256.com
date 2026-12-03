'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ApiKeyPermission } from '@/lib/api/developer';
import { loadPermissionCatalog, type PermissionCatalog } from '@/lib/actions/developer';
import { useResource } from '@/lib/resource';

export interface DeveloperPermissions {
  scopes: string[];
  baseScopes: string[];
  scopeUniverse: string[];
  grantable: ApiKeyPermission[];
}

const EMPTY_CATALOG: PermissionCatalog = { scopes: [], baseScopes: [], scopeUniverse: [], grantable: [] };

const DeveloperPermissionsContext = createContext<DeveloperPermissions | null>(null);

export function DeveloperPermissionsProvider({ children }: { children: ReactNode }) {
  const { state } = useResource<PermissionCatalog>('developer-permissions', loadPermissionCatalog);
  const catalog = state.status === 'loaded' ? state.data : EMPTY_CATALOG;

  const value = useMemo<DeveloperPermissions>(
    () => ({ scopes: catalog.scopes, baseScopes: catalog.baseScopes, scopeUniverse: catalog.scopeUniverse, grantable: catalog.grantable }),
    [catalog]
  );
  return <DeveloperPermissionsContext.Provider value={value}>{children}</DeveloperPermissionsContext.Provider>;
}

export function useDeveloperPermissions(): DeveloperPermissions {
  const ctx = useContext(DeveloperPermissionsContext);
  if (!ctx) throw new Error('useDeveloperPermissions must be used within the developer settings layout');
  return ctx;
}
