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

const api = vi.hoisted(() => ({ clients: vi.fn(), info: vi.fn(), update: vi.fn(), saveInfo: vi.fn() }));
const screen = vi.hoisted(() => ({ row: null as unknown, dialog: null as unknown }));

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

vi.mock('@karasu-lab/ui', () => ({ Button: () => null, ConfirmDialog: () => null }));

vi.mock('@/lib/actions/developer', () => ({
  deleteApiKey: vi.fn(),
  loadApiKeyDetail: vi.fn(),
  loadApiKeys: async () => [],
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
vi.mock('./api-key-row', () => ({ ApiKeyRow: () => null }));
vi.mock('./create-api-key-dialog', () => ({ CreateApiKeyDialog: () => null }));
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
    root = createRoot(document.createElement('div'));
  });

  afterEach(async () => {
    await act(async () => root.unmount());
  });

  const render = () =>
    act(async () =>
      root.render(
        <StoreProvider>
          <DeveloperSection />
        </StoreProvider>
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
