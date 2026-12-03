// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoadingProvider, useIsLoading } from '@/components/settings/loading-context';
import { ResourceProvider, useResource } from './resource';

function deferred() {
  let resolve!: (value: string) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<string>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  return { promise, resolve, reject };
}

describe('useResource', () => {
  let root: Root;
  let resource: ReturnType<typeof useResource<string>>;
  let loading: boolean;
  const load = vi.fn<() => Promise<string>>();
  const onError = vi.fn();

  function Consumer() {
    resource = useResource('value', load, onError);
    return null;
  }

  function Indicator() {
    loading = useIsLoading();
    return null;
  }

  const render = (mounted = true) =>
    act(async () =>
      root.render(
        <LoadingProvider>
          <ResourceProvider>
            <Indicator />
            {mounted && <Consumer />}
          </ResourceProvider>
        </LoadingProvider>
      )
    );

  beforeEach(() => {
    vi.resetAllMocks();
    root = createRoot(document.createElement('div'));
  });

  afterEach(async () => {
    await act(async () => root.unmount());
  });

  it('keeps the data while reloading and after a failed reload', async () => {
    const first = deferred();
    const second = deferred();
    load.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    await render();
    expect(resource.state).toEqual({ status: 'loading' });
    expect(loading).toBe(true);

    await act(async () => first.resolve('first'));
    expect(loading).toBe(false);

    await act(async () => void resource.reload());
    expect(resource.state).toEqual({ status: 'loaded', data: 'first' });
    expect(loading).toBe(true);

    await act(async () => second.reject(new Error('offline')));
    expect(resource.state).toEqual({ status: 'loaded', data: 'first' });
    expect(onError).toHaveBeenCalledTimes(1);
    expect(loading).toBe(false);
  });

  it('shows the previous data as soon as the consumer mounts again', async () => {
    load.mockResolvedValueOnce('first').mockReturnValue(deferred().promise);
    await render();
    await render(false);
    await render();

    expect(resource.state).toEqual({ status: 'loaded', data: 'first' });
  });

  it('ignores an older response that arrives after an update', async () => {
    const stale = deferred();
    load.mockResolvedValueOnce('first').mockReturnValueOnce(stale.promise);
    await render();
    await act(async () => void resource.reload());

    await act(async () => resource.update(() => 'edited'));
    await act(async () => stale.resolve('stale'));

    expect(resource.state).toEqual({ status: 'loaded', data: 'edited' });
    expect(loading).toBe(false);
  });
});
