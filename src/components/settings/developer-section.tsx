'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, ConfirmDialog } from '@karasu-lab/ui';
import { deleteApiKey, loadApiKeys, loadOAuthClients } from '@/lib/actions/developer';
import { deleteOAuthClient, type ApiKeyCreated, type ApiKeySummary, type OAuthClientCreated, type OAuthClientSummary } from '@/lib/api/developer';
import { useResource } from '@/lib/resource';
import type { ApiKeyEditTarget } from './use-create-api-key-dialog';
import { useAuthClient } from '@/lib/auth/client';
import { useClientStore, useKeyStore } from '@/app/settings/developer/store-provider';
import { ApiKeyRow } from './api-key-row';
import { OAuthClientRow } from './oauth-client-row';
import { SettingsItemGroup } from './settings-item-container';
import { CreateApiKeyDialog } from './create-api-key-dialog';
import { OAuthClientDialog } from './oauth-client-dialog';
import { OAuthClientInfoDialog } from './oauth-client-info-dialog';
import { OAuthClientTestDialog } from './oauth-client-test-dialog';
import { RotateSecretDialog } from './rotate-secret-dialog';

type PendingDelete = { type: 'client'; id: string; name: string } | { type: 'key'; id: string; name: string };

export function DeveloperSection() {
  const auth = useAuthClient();
  const t = useTranslations();
  const clientStore = useClientStore();
  const keyStore = useKeyStore();

  const { state: clientsState, reload: reloadClients, update: updateClients } = useResource<OAuthClientSummary[]>('developer-clients', loadOAuthClients);
  const { state: keysState, reload: reloadKeys, update: updateKeys } = useResource<ApiKeySummary[]>('developer-keys', loadApiKeys);
  const [clientDialogOpen, setClientDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<OAuthClientSummary | null>(null);
  const [loadingClientId, setLoadingClientId] = useState<string | null>(null);
  const [infoClient, setInfoClient] = useState<OAuthClientSummary | null>(null);
  const [testingClient, setTestingClient] = useState<OAuthClientSummary | null>(null);
  const [rotatingClient, setRotatingClient] = useState<OAuthClientSummary | null>(null);
  const [keyDialogOpen, setKeyDialogOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<ApiKeyEditTarget | null>(null);
  const [loadingKeyId, setLoadingKeyId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  async function openEditClient(client: OAuthClientSummary) {
    setEditingClient(client);
    setLoadingClientId(client.client_id);
    const loaded = await clientStore.load(client);
    setLoadingClientId((current) => (current === client.client_id ? null : current));
    setEditingClient((current) => (current?.client_id === client.client_id ? loaded : current));
  }

  async function openEditKey(key: ApiKeySummary) {
    const target = { summary: key };
    setEditingKey(target);
    setLoadingKeyId(key.id);
    const loaded = await keyStore.load(target).catch(() => null);
    setLoadingKeyId((current) => (current === key.id ? null : current));
    setEditingKey((current) => (current?.summary.id === key.id ? loaded : current));
  }

  function handleClientCreated(client: OAuthClientCreated) {
    updateClients((prev) => [client, ...prev]);
  }

  function handleClientUpdated(updated: OAuthClientSummary) {
    updateClients((prev) => prev.map((c) => (c.client_id === updated.client_id ? updated : c)));
  }

  function handleKeySaved(key: ApiKeyCreated | null) {
    if (key) updateKeys((prev) => [key, ...prev]);
    else void reloadKeys();
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    if (pendingDelete.type === 'client') {
      await deleteOAuthClient(auth, pendingDelete.id);
      updateClients((prev) => prev.filter((c) => c.client_id !== pendingDelete.id));
    } else {
      await deleteApiKey(pendingDelete.id);
      updateKeys((prev) => prev.filter((k) => k.id !== pendingDelete.id));
    }
  }

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">{t('settings.developer.oauthClients')}</h2>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t('settings.developer.createClient')}
            disabled={clientsState.status === 'loading'}
            onClick={() => setClientDialogOpen(true)}
          >
            <Plus />
          </Button>
        </div>
        {clientsState.status === 'error' ? (
          <div className="flex items-center gap-3 py-2">
            <p className="text-sm text-destructive">{t('settings.developer.loadError')}</p>
            <Button variant="ghost" size="sm" onClick={() => void reloadClients()}>
              {t('settings.developer.retry')}
            </Button>
          </div>
        ) : clientsState.status === 'loaded' && clientsState.data.length === 0 ? (
          <p className="text-sm text-muted-foreground py-2">{t('settings.developer.noClients')}</p>
        ) : clientsState.status === 'loaded' ? (
          <SettingsItemGroup>
            {clientsState.data.map((c) => (
              <OAuthClientRow
                key={c.client_id}
                client={c}
                onSelect={setInfoClient}
                onTest={setTestingClient}
                onEdit={(client) => void openEditClient(client)}
                onDelete={(clientId) => setPendingDelete({ type: 'client', id: clientId, name: c.client_name ?? c.client_id })}
                onRotateSecret={setRotatingClient}
              />
            ))}
          </SettingsItemGroup>
        ) : null}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">{t('settings.developer.apiKeys')}</h2>
          <Button size="icon-sm" variant="ghost" aria-label={t('settings.developer.createKey')} disabled={keysState.status === 'loading'} onClick={() => setKeyDialogOpen(true)}>
            <Plus />
          </Button>
        </div>
        {keysState.status === 'error' ? (
          <div className="flex items-center gap-3 py-2">
            <p className="text-sm text-destructive">{t('settings.developer.loadError')}</p>
            <Button variant="ghost" size="sm" onClick={() => void reloadKeys()}>
              {t('settings.developer.retry')}
            </Button>
          </div>
        ) : keysState.status === 'loaded' && keysState.data.length === 0 ? (
          <p className="text-sm text-muted-foreground py-2">{t('settings.developer.noKeys')}</p>
        ) : keysState.status === 'loaded' ? (
          <SettingsItemGroup>
            {keysState.data.map((k) => (
              <ApiKeyRow
                key={k.id}
                apiKey={k}
                onEdit={(key) => void openEditKey(key)}
                onDelete={(id) => setPendingDelete({ type: 'key', id, name: k.name ?? '' })}
              />
            ))}
          </SettingsItemGroup>
        ) : null}
      </section>

      <OAuthClientDialog
        open={clientDialogOpen}
        onOpenChange={setClientDialogOpen}
        onSave={clientStore.save}
        onSaved={handleClientCreated}
      />
      {infoClient && (
        <OAuthClientInfoDialog
          open={infoClient !== null}
          onOpenChange={(open) => {
            if (!open) setInfoClient(null);
          }}
          client={infoClient}
        />
      )}
      {testingClient && (
        <OAuthClientTestDialog
          open={testingClient !== null}
          onOpenChange={(open) => {
            if (!open) setTestingClient(null);
          }}
          client={testingClient}
        />
      )}
      {editingClient && (
        <OAuthClientDialog
          open={editingClient !== null}
          onOpenChange={(open) => {
            if (!open) setEditingClient(null);
          }}
          client={editingClient}
          loadingClient={loadingClientId === editingClient.client_id}
          onSave={clientStore.save}
          onSaved={handleClientUpdated}
        />
      )}
      <CreateApiKeyDialog open={keyDialogOpen} onOpenChange={setKeyDialogOpen} onSave={keyStore.save} onSaved={handleKeySaved} />
      {editingKey && (
        <CreateApiKeyDialog
          open={editingKey !== null}
          onOpenChange={(open) => {
            if (!open) setEditingKey(null);
          }}
          apiKey={editingKey}
          loadingKey={loadingKeyId === editingKey.summary.id}
          onSave={keyStore.save}
          onSaved={handleKeySaved}
        />
      )}
      {rotatingClient && (
        <RotateSecretDialog
          open={rotatingClient !== null}
          onOpenChange={(open) => {
            if (!open) setRotatingClient(null);
          }}
          clientId={rotatingClient.client_id}
          clientName={rotatingClient.client_name ?? rotatingClient.client_id}
        />
      )}
      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={t('settings.developer.deleteConfirm.title')}
        description={t('settings.developer.deleteConfirm.description', {
          name: pendingDelete?.name ?? '',
        })}
        confirmLabel={t('settings.developer.delete')}
        cancelLabel={t('settings.developer.deleteConfirm.cancel')}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
