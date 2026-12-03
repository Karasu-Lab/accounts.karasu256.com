// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { oauthClientIsPublic, type OAuthClientSummary } from '@/lib/api/developer';
import { DeveloperSection } from './developer-section';
import type { OAuthClientDialog } from './oauth-client-dialog';
import type { OAuthClientRow } from './oauth-client-row';
import { StoreProvider } from '@/app/settings/developer/store-provider';
import { ResourceProvider } from '@/lib/resource';

const api = vi.hoisted(() => ({ clients: vi.fn(), info: vi.fn(), update: vi.fn(), saveInfo: vi.fn(), keys: vi.fn(), keyDetail: vi.fn() }));
const screen = vi.hoisted(() => ({ row: null as unknown, dialog: null as unknown, keyRow: null as unknown, keyDialog: null as unknown, keyRowUnmounts: 0 }));

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

vi.mock('@karasu-lab/ui', () => ({ Button: () => null, ConfirmDialog: () => null }));

vi.mock('@/lib/actions/developer', () => ({
  deleteApiKey: vi.fn(),
  loadApiKeyDetail: api.keyDetail,
  loadApiKeys: api.keys,
  loadOAuthClientInfo: api.info,
  loadOAuthClients: api.clients,
  saveOAuthClientInfo: api.saveInfo,
}));

vi.mock('@/lib/api/developer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/developer')>()),
  updateOAuthClient: api.update,
}));

vi.mock('@/lib/auth/client', () => ({ useAuthClient: () => ({}) }));
vi.mock('@/lib/avatar/oauth-client-icon-upload', () => ({ uploadOAuthClientIcon: vi.fn() }));
vi.mock('@/components/settings/developer-permissions-context',() => {
  const permissions = { scopeUniverse: [] };
  return { useDeveloperPermissions: () => permissions };
});
vi.mock('./loading-context', () => ({ useReportLoading: () => {} }));
vi.mock('./settings-item-container', () => ({ SettingsItemGroup: ({ children }: { children: React.ReactNode }) => children }));
vi.mock('./api-key-row', async () => {
  const { useEffect } = await import('react');
  return {
    ApiKeyRow: (props: unknown) => {
      screen.keyRow = props;
      useEffect(
        () => () => {
          screen.keyRowUnmounts += 1;
        },
        []
      );
      return null;
    },
  };
});
vi.mock('./create-api-key-dialog', () => ({
  CreateApiKeyDialog: (props: { apiKey?: unknown }) => {
    if (props.apiKey) screen.keyDialog = props;
    return null;
  },
}));
vi.mock('./oauth-client-info-dialog', () => ({ OAuthClientInfoDialog: () => null }));
vi.mock('./oauth-client-test-dialog', () => ({ OAuthClientTestDialog: () => null }));
vi.mock('./rotate-secret-dialog', () => ({ RotateSecretDialog: () => null }));

vi.mock('./oauth-client-row', () => ({
  OAuthClientRow: (props: unknown) => {
    screen.row = props;
    return null;
  },
}));

vi.mock('./oauth-client-dialog', () => ({
  OAuthClientDialog: (props: { client?: unknown }) => {
    if (props.client) screen.dialog = props;
    return null;
  },
}));

type RowProps = React.ComponentProps<typeof OAuthClientRow>;
type DialogProps = React.ComponentProps<typeof OAuthClientDialog>;

const row = () => screen.row as RowProps;
const dialog = () => screen.dialog as DialogProps;

const clientWith = (method: string): OAuthClientSummary => ({
  client_id: 'client-one',
  client_name: 'Client',
  redirect_uris: ['https://client.test/callback'],
  token_endpoint_auth_method: method,
});

describe('editing an OAuth client', () => {
  let root: Root;

  beforeEach(() => {
    vi.resetAllMocks();
    screen.row = null;
    screen.dialog = null;
    api.saveInfo.mockResolvedValue({});
    api.keys.mockResolvedValue([]);
    screen.keyRowUnmounts = 0;
    screen.keyDialog = null;
    root = createRoot(document.createElement('div'));
  });

  afterEach(async () => {
    await act(async () => root.unmount());
  });

  const render = () =>
    act(async () =>
      root.render(
        <ResourceProvider>
          <StoreProvider>
            <DeveloperSection />
          </StoreProvider>
        </ResourceProvider>
      )
    );

  it('opens the dialog before the client information arrives and then fills it in', async () => {
    api.clients.mockResolvedValue([clientWith('none')]);
    let respond!: (info: unknown) => void;
    api.info.mockReturnValue(new Promise((resolve) => (respond = resolve)));
    await render();

    await act(async () => row().onEdit(clientWith('none')));
    expect(dialog().loadingClient).toBe(true);
    expect(dialog().client?.description).toBeUndefined();

    await act(async () => respond({ name: 'Client', description: 'Loaded', icon_url: null, resource: null, public: true }));
    expect(dialog().loadingClient).toBe(false);
    expect(dialog().client?.description).toBe('Loaded');
  });

  it('keeps the listed API keys while reloading them', async () => {
    const key = { id: 'key-one', name: 'Key' };
    api.clients.mockResolvedValue([]);
    api.keys.mockResolvedValueOnce([key]).mockReturnValue(new Promise(() => {}));
    api.keyDetail.mockResolvedValue({ permissions_bitmask: 'AQ' });
    await render();
    await act(async () => (screen.keyRow as { onEdit: (target: unknown) => void }).onEdit(key));

    await act(async () => (screen.keyDialog as { onSaved: (saved: null) => void }).onSaved(null));

    expect(api.keys).toHaveBeenCalledTimes(2);
    expect(screen.keyRowUnmounts).toBe(0);
  });

  it('opens the API key dialog before the permissions arrive', async () => {
    const key = { id: 'key-one', name: 'Key' };
    api.clients.mockResolvedValue([]);
    api.keys.mockResolvedValue([key]);
    let respond!: (detail: unknown) => void;
    api.keyDetail.mockReturnValue(new Promise((resolve) => (respond = resolve)));
    await render();
    const keyRow = () => screen.keyRow as { onEdit: (target: unknown) => void };
    const keyDialog = () => screen.keyDialog as { loadingKey: boolean; apiKey: { permissionsBitmask?: string } };

    await act(async () => keyRow().onEdit(key));
    expect(keyDialog().loadingKey).toBe(true);

    await act(async () => respond({ permissions_bitmask: 'AQ' }));
    expect(keyDialog().loadingKey).toBe(false);
    expect(keyDialog().apiKey.permissionsBitmask).toBe('AQ');
  });

  it.each([
    { from: 'none', makePublic: false, to: 'client_secret_basic' },
    { from: 'client_secret_basic', makePublic: true, to: 'none' },
  ])('lists $to after switching from $from', async ({ from, makePublic, to }) => {
    const client = clientWith(from);
    api.clients.mockResolvedValue([client]);
    api.info.mockResolvedValue(null);
    api.update.mockResolvedValue(client);
    await render();
    await act(async () => row().onEdit(client));

    await act(async () => {
      const values = {
        name: 'Client',
        description: '',
        clientType: 'web' as const,
        publicClient: makePublic,
        redirectUris: client.redirect_uris,
        iconFile: null,
        scopes: [],
      };
      dialog().onSaved(await dialog().onSave(values, client));
    });

    expect(row().client.token_endpoint_auth_method).toBe(to);
    expect(oauthClientIsPublic(row().client)).toBe(makePublic);
  });
});
