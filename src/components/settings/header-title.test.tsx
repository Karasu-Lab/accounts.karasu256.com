import { describe, expect, it, vi } from 'vitest';
import { HeaderTitle } from './header-title';

vi.mock('next-intl/server', () => ({ getTranslations: async () => (key: string) => key }));

describe('header title', () => {
  it.each([
    ['/settings', 'settings.title'],
    ['/settings/developer', 'settings.developer.title'],
  ])('resolves the title of %s from its page metadata', async (pathname, title) => {
    expect(await HeaderTitle({ pathname })).toBe(title);
  });
});
