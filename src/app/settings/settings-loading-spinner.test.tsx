// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sessionUser = { id: 'user-1', name: 'Test User', email: 'test@example.com', image: null };

const session: { state: { data: unknown; isPending: boolean } } = {
  state: { data: null, isPending: true },
};

vi.mock('next-intl', () => ({
  useTranslations: () => Object.assign((key: string) => key, { has: () => false }),
}));

const routerStub = { replace: () => {}, push: () => {}, refresh: () => {} };

vi.mock('next/navigation', () => ({
  usePathname: () => '/settings',
  useRouter: () => routerStub,
}));

vi.mock('@/lib/actions/settings-pages', () => ({
  loadSettingsPages: async () => [],
}));

vi.mock('@/lib/client-config',() => ({
  useClientConfig: () => ({
    authApiUrl: 'https://api-auth.karasu256.com',
    authUrl: 'https://auth.karasu256.com',
    signOutUrl: 'https://auth.karasu256.com/sign-out',
    rootAppUrl: 'https://karasu256.com',
    cdnUrl: 'https://cdn.karasu256.com',
  }),
}));

vi.mock('@/lib/auth/client', () => ({
  AuthClientProvider: ({ children }: { children: unknown }) => children,
  useAuthClient: () => ({
    authClient: {
      useSession: () => ({ ...session.state, refetch: async () => {} }),
      getSession: async () => ({ data: null }),
      signOut: async () => {},
    },
    bridgeFirebaseSession: async () => {},
    config: { authApiUrl: 'https://api-auth.karasu256.com', authUrl: 'https://auth.karasu256.com' },
  }),
}));

vi.mock('@/lib/api/accounts', () => ({
  listAccounts: async () => ({ accounts: [] }),
  switchAccount: async () => ({ uid: 'user-1' }),
  removeAccount: async () => {},
}));

vi.mock('@/components/settings/add-account-dialog', () => ({
  AddAccountDialog: () => null,
}));

vi.mock('@/components/settings/header-account-menu', () => ({
  HeaderAccountMenu: () => null,
}));

vi.mock('@karasu-lab/ui', () => ({
  toast: { error: () => {}, success: () => {} },
  Spinner: () => <div data-testid="loading-spinner" />,
  SwitchingAccountOverlay: () => null,
}));

import { SettingsShell } from './shell';

function spinnerVisible(container: HTMLElement) {
  return container.querySelector('[data-testid="loading-spinner"]') !== null;
}

describe('settings loading spinner', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    session.state = { data: null, isPending: true };
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  async function render(initialUser: typeof sessionUser | null) {
    await act(async () => {
      root.render(
        <SettingsShell appUrl="https://app.karasu256.com/" initialUser={initialUser}>
          <div data-testid="page-content" />
        </SettingsShell>
      );
    });
  }

  it('stays hidden for the server-covered first load, then shows during a later refetch and hides after', async () => {
    await render(sessionUser);
    expect(spinnerVisible(container)).toBe(false);
    expect(container.querySelector('[data-testid="page-content"]')).not.toBeNull();

    session.state = { data: { user: sessionUser }, isPending: false };
    await render(sessionUser);
    expect(spinnerVisible(container)).toBe(false);

    session.state = { data: { user: sessionUser }, isPending: true };
    await render(sessionUser);
    expect(spinnerVisible(container)).toBe(true);
    expect(container.querySelector('[data-testid="page-content"]')).not.toBeNull();

    session.state = { data: { user: sessionUser }, isPending: false };
    await render(sessionUser);
    expect(spinnerVisible(container)).toBe(false);
  });

  it('keeps the page mounted when the session resolves and remounts it only for another account', async () => {
    const mounted = vi.fn();
    function Page() {
      React.useEffect(() => mounted(), []);
      return null;
    }
    const renderPage = () =>
      act(async () =>
        root.render(
          <SettingsShell appUrl="https://app.karasu256.com/" initialUser={null} title={<h1>Developer</h1>}>
            <Page />
          </SettingsShell>
        )
      );

    await renderPage();
    expect(container.querySelector('h1')?.textContent).toBe('Developer');

    session.state = { data: { user: sessionUser }, isPending: false };
    await renderPage();
    expect(mounted).toHaveBeenCalledTimes(1);

    session.state = { data: { user: { ...sessionUser, id: 'user-2' } }, isPending: false };
    await renderPage();
    expect(mounted).toHaveBeenCalledTimes(2);
  });

  it('shows during the initial load when there is no server-resolved user', async () => {
    await render(null);
    expect(spinnerVisible(container)).toBe(true);
    expect(container.querySelector('[data-testid="page-content"]')).not.toBeNull();

    session.state = { data: { user: sessionUser }, isPending: false };
    await render(null);
    expect(spinnerVisible(container)).toBe(false);
  });
});
