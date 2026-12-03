// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ResourceProvider } from '@/lib/resource';
import { AuthorizedAppsClient } from './client';

const apps = [
  { id: 'consent-1', clientId: 'client-one', scopes: [], createdAt: '2026-01-02T00:00:00.000Z' },
  { id: 'consent-2', clientId: 'client-two', scopes: [], createdAt: '2026-02-03T00:00:00.000Z' },
];

const api = vi.hoisted(() => ({ list: vi.fn(), get: vi.fn(), revoke: vi.fn() }));

vi.mock('next-intl', () => ({
  useTranslations: () => Object.assign((key: string) => key, { has: () => false }),
}));

vi.mock('@/lib/api/authorized-apps', () => ({
  authorizedAppIconUrl: () => '',
  listAuthorizedApps: api.list,
  getAuthorizedApp: api.get,
  revokeAuthorizedApp: api.revoke,
}));

vi.mock('@/lib/auth/client', () => ({
  useAuthClient: () => ({ config: {} }),
}));

vi.mock('@karasu-lab/ui', () => ({
  Button: ({ children, onClick }: React.ComponentProps<'button'>) => <button onClick={onClick}>{children}</button>,
  ConfirmDialog: ({ open, onConfirm }: { open: boolean; onConfirm: () => void }) => (open ? <button data-testid="confirm" onClick={onConfirm} /> : null),
  Dialog: ({ open, children }: { open: boolean; children: React.ReactNode }) => (open ? <div data-testid="info-dialog">{children}</div> : null),
  DialogPortal: ({ children }: { children: React.ReactNode }) => children,
  DialogBackdrop: () => null,
  DialogPopup: ({ children }: { children: React.ReactNode }) => children,
  DialogTitle: ({ children }: { children: React.ReactNode }) => children,
  DialogClose: ({ render }: { render: React.ReactElement }) => render,
  toast: { success: () => {}, error: () => {} },
}));

describe('authorized apps screen', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.resetAllMocks();
    api.list.mockResolvedValue(apps);
    api.get.mockResolvedValue(apps[0]);
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
  });

  const render = () =>
    act(async () =>
      root.render(
        <ResourceProvider>
          <AuthorizedAppsClient />
        </ResourceProvider>
      )
    );
  const click = (element: Element | null) => act(async () => (element as HTMLElement).click());
  const items = () => container.querySelectorAll('[data-slot="settings-item-container"]');
  const itemButtons = () => items()[0].querySelectorAll('button');

  it('opens the information of the selected app', async () => {
    await render();
    await click(itemButtons()[0]);
    expect(container.querySelector('[data-testid="info-dialog"]')?.textContent).toContain('client-one');
  });

  it('revokes an app only after confirmation', async () => {
    await render();
    await click(itemButtons()[1]);
    expect(api.revoke).not.toHaveBeenCalled();

    await click(container.querySelector('[data-testid="confirm"]'));
    expect(api.revoke).toHaveBeenCalledWith(expect.anything(), 'consent-1');
    expect(items()).toHaveLength(1);
  });

  it('offers a retry when loading fails', async () => {
    api.list.mockRejectedValueOnce(new Error('load failed'));
    await render();
    expect(items()).toHaveLength(0);

    await click(container.querySelector('button'));
    expect(items()).toHaveLength(2);
  });
});
