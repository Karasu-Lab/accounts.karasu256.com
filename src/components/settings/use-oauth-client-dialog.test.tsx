// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { oauthClientIsPublic, type OAuthClientSummary } from '@/lib/api/developer';
import { useOAuthClientDialog } from './use-oauth-client-dialog';

const api = vi.hoisted(() => ({ update: vi.fn(), saveInfo: vi.fn() }));

vi.mock('next-intl', () => ({
  useTranslations: () => Object.assign((key: string) => key, { has: () => false }),
}));

vi.mock('@karasu-lab/ui', () => ({ Button: () => null, Input: () => null }));

vi.mock('@/lib/api/developer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/developer')>()),
  updateOAuthClient: api.update,
}));

vi.mock('@/lib/actions/developer', () => ({ saveOAuthClientInfo: api.saveInfo }));

vi.mock('@/lib/auth/client', () => ({ useAuthClient: () => ({}) }));

vi.mock('./use-permission-sections', () => ({
  usePermissionSections: () => ({ sections: [], baseScopes: [] }),
  groupSectionsByOperation: () => [],
}));

describe('saving an OAuth client', () => {
  let root: Root;

  beforeEach(() => {
    vi.resetAllMocks();
    api.saveInfo.mockResolvedValue({});
    root = createRoot(document.createElement('div'));
  });

  afterEach(async () => {
    await act(async () => root.unmount());
  });

  it.each([
    { from: 'none', makePublic: false, to: 'client_secret_basic' },
    { from: 'client_secret_basic', makePublic: true, to: 'none' },
  ])('hands over $to after switching from $from', async ({ from, makePublic, to }) => {
    const client: OAuthClientSummary = {
      client_id: 'client-one',
      client_name: 'Client',
      redirect_uris: ['https://client.test/callback'],
      token_endpoint_auth_method: from,
    };
    api.update.mockResolvedValue(client);
    const onSaved = vi.fn();
    let spec!: ReturnType<typeof useOAuthClientDialog>['spec'];
    function Harness() {
      spec = useOAuthClientDialog({ open: true, onOpenChange: () => {}, client, onSaved, onUploadIcon: vi.fn() }).spec;
      return null;
    }
    await act(async () => root.render(<Harness />));

    const publicField = spec.sections[0].fields.find((field) => field.key === 'publicClient');
    await act(async () => publicField?.switch?.onCheckedChange(makePublic));
    await act(async () => spec.onPrimary());

    const saved = onSaved.mock.calls[0][0] as OAuthClientSummary;
    expect(saved.token_endpoint_auth_method).toBe(to);
    expect(oauthClientIsPublic(saved)).toBe(makePublic);
  });
});
