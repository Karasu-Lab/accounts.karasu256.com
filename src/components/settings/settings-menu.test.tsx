// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { SettingsMenu } from './settings-menu';
import { SettingsMenuContext } from './settings-menu-context';
import { SettingsPagesProvider } from './settings-pages-context';
import { UserContext } from './user-context';

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock('@/lib/actions/settings-pages', () => ({
  loadSettingsPages: async () => [{ href: '/settings/example', group: 'account', title: 'Example', icon: 'shield', iconBackgroundColor: '#000000' }],
}));

it('renders an item for each loaded settings page', async () => {
  const container = document.createElement('div');
  const root = createRoot(container);

  await act(async () => {
    root.render(
      <UserContext.Provider value={{ ready: false } as never}>
        <SettingsMenuContext.Provider value={{} as never}>
          <SettingsPagesProvider>
            <SettingsMenu />
          </SettingsPagesProvider>
        </SettingsMenuContext.Provider>
      </UserContext.Provider>
    );
  });

  expect(container.querySelector('a[href="/settings/example"]')?.getAttribute('aria-label')).toBe('Example');

  await act(async () => root.unmount());
});
