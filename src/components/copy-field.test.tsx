// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { ClipboardProvider } from '@/lib/clipboard';
import { CopyField } from './copy-field';

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

vi.mock('@karasu-lab/ui', () => ({
  Button: (props: React.ComponentProps<'button'>) => <button type="button" onClick={props.onClick}>{props.children}</button>,
  Input: (props: React.ComponentProps<'input'>) => <input {...props} />,
}));

describe('copy field', () => {
  it('copies the value and keeps a label next to the check mark', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const container = document.createElement('div');
    const root = createRoot(container);
    await act(async () =>
      root.render(
        <ClipboardProvider>
          <CopyField value="secret-value" />
        </ClipboardProvider>
      )
    );
    const button = container.querySelector('button') as HTMLButtonElement;
    expect(button.textContent).toBe('copy');

    await act(async () => button.click());

    expect(writeText).toHaveBeenCalledWith('secret-value');
    expect(button.textContent).toBe('copied');
    expect(button.querySelector('svg')).not.toBeNull();
    await act(async () => root.unmount());
  });
});
