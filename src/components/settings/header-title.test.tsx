import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { ClientConfigProvider } from '@/lib/client-config';
import { HeaderFrame } from './header-frame';
import { HeaderTitle } from './header-title';

vi.mock('next-intl/server', () => ({ getTranslations: async () => (key: string) => key }));

describe('header title', () => {
  it.each([
    ['/settings', 'settings.title'],
    ['/settings/developer', 'settings.developer.title'],
  ])('resolves the title of %s from its page metadata', async (pathname, title) => {
    expect(renderToStaticMarkup(await HeaderTitle({ pathname }))).toContain(`>${title}</h1>`);
  });

  it('is part of the server markup before the client configuration has loaded', async () => {
    const title = await HeaderTitle({ pathname: '/settings/developer' });
    const markup = renderToStaticMarkup(
      <ClientConfigProvider fallback={<HeaderFrame title={title} />}>
        <p>needs configuration</p>
      </ClientConfigProvider>
    );

    expect(markup).toContain('>settings.developer.title</h1>');
    expect(markup).not.toContain('needs configuration');
  });
});
