'use client';

import { useMemo, type ReactNode } from 'react';
import { useDeveloperPermissions } from '@/components/settings/developer-permissions-context';
import type { ApiKeyEditTarget } from '@/components/settings/use-create-api-key-dialog';
import { createApiKey, loadApiKeyDetail, loadOAuthClientInfo, saveOAuthClientInfo, updateApiKeyPermissions } from '@/lib/actions/developer';
import { createOAuthClient, decodePermissionBitmask, updateOAuthClient, type ApiKeyCreated, type OAuthClientCreated, type OAuthClientSummary } from '@/lib/api/developer';
import { useAuthClient } from '@/lib/auth/client';
import { uploadOAuthClientIcon } from '@/lib/avatar/oauth-client-icon-upload';
import { createStoreContext, type Store } from '@/lib/store';
import { apiKeyFormSchema, authMethodSchema, clientTypeSchema, oauthClientFormSchema, savedClientAuthSchema, type ApiKeyFormValues, type OAuthClientFormValues } from './schema';

const { Provider: ClientProvider, useStore: useClientStore } = createStoreContext<OAuthClientSummary, OAuthClientFormValues, OAuthClientCreated>();
const { Provider: KeyProvider, useStore: useKeyStore } = createStoreContext<ApiKeyEditTarget, ApiKeyFormValues, ApiKeyCreated | null>();

export { useClientStore, useKeyStore };

const keyStore: Store<ApiKeyEditTarget, ApiKeyFormValues, ApiKeyCreated | null> = {
  async load(target) {
    const detail = await loadApiKeyDetail(target.summary.id);
    if (!detail) throw new Error(`Failed to load API key ${target.summary.id}`);
    return { ...target, permissionsBitmask: detail.permissions_bitmask };
  },
  async save(values, target) {
    const { name, permissionIds } = apiKeyFormSchema.parse(values);
    if (!target) return createApiKey(name, permissionIds);
    await updateApiKeyPermissions(target.summary.id, permissionIds);
    return null;
  },
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const auth = useAuthClient();
  const { scopeUniverse } = useDeveloperPermissions();

  const store = useMemo<Store<OAuthClientSummary, OAuthClientFormValues, OAuthClientCreated>>(
    () => ({
      async load(client) {
        const info = await loadOAuthClientInfo(client.client_id).catch(() => null);
        if (!info) return client;
        return {
          ...client,
          client_name: info.name,
          icon_url: info.icon_url,
          description: info.description,
          resource: info.resource,
          public: info.public,
          scope: info.scope_bitmask ? decodePermissionBitmask(scopeUniverse, info.scope_bitmask).join(' ') : client.scope,
        };
      },
      async save(values, client) {
        const { name, description, clientType, publicClient, redirectUris, iconFile, scopes } = oauthClientFormSchema.parse(values);
        const scope = scopes.join(' ');
        const saved = client
          ? await updateOAuthClient(auth, client.client_id, {
              client_name: name,
              ...(clientType === clientTypeSchema.enum.web
                ? { redirect_uris: redirectUris, token_endpoint_auth_method: publicClient ? authMethodSchema.enum.none : authMethodSchema.enum.client_secret_basic }
                : {}),
              scope,
            })
          : await createOAuthClient(auth, { client_name: name, redirect_uris: redirectUris, scope, type: clientType, publicClient });
        const iconUrl = iconFile ? await uploadOAuthClientIcon(saved.client_id, iconFile) : (client?.icon_url ?? client?.logo_uri ?? null);
        if (iconFile && iconUrl) await updateOAuthClient(auth, saved.client_id, { logo_uri: iconUrl });
        const { isPublic, authMethod } = savedClientAuthSchema.parse({ clientType, publicClient, authMethod: saved.token_endpoint_auth_method });
        const resource = client?.resource ?? null;
        const { client_secret: secret } = await saveOAuthClientInfo(saved.client_id, { name, iconUrl, description, resource, public: isPublic });
        return {
          ...saved,
          token_endpoint_auth_method: authMethod,
          client_name: name,
          logo_uri: iconUrl ?? undefined,
          icon_url: iconUrl,
          description,
          resource,
          public: isPublic,
          ...(secret && { client_secret: secret }),
        };
      },
    }),
    [auth, scopeUniverse]
  );

  return (
    <ClientProvider store={store}>
      <KeyProvider store={keyStore}>{children}</KeyProvider>
    </ClientProvider>
  );
}
