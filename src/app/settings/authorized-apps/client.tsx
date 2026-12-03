'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AppWindow, ChevronRight, Unlink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, ConfirmDialog, toast } from '@karasu-lab/ui';
import { authorizedAppIconUrl, getAuthorizedApp, listAuthorizedApps, revokeAuthorizedApp, type AuthorizedApp, type AuthorizedAppSummary } from '@/lib/api/authorized-apps';
import { useAuthClient } from '@/lib/auth/client';
import { SettingsItemContainer, SettingsItemGroup, SettingsItemIconButton } from '@/components/settings/settings-item-container';
import { AuthorizedAppInfoDialog } from '@/components/settings/authorized-app-info-dialog';
import { useReportError } from '@/components/settings/error-context';
import { useReportLoading } from '@/components/settings/loading-context';

type ListState = { status: 'loading' } | { status: 'error' } | { status: 'loaded'; apps: AuthorizedAppSummary[] };

export function AuthorizedAppsClient({ iconBackgroundColor = '#ea580c' }: { iconBackgroundColor?: string }) {
  const auth = useAuthClient();
  const t = useTranslations();
  const reportError = useReportError();
  const [state, setState] = useState<ListState>({ status: 'loading' });
  useReportLoading('authorized-apps', state.status === 'loading');
  const [infoApp, setInfoApp] = useState<AuthorizedAppSummary | null>(null);
  const [infoDetail, setInfoDetail] = useState<AuthorizedApp | null>(null);
  const infoTargetRef = useRef<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [pendingRevoke, setPendingRevoke] = useState<AuthorizedAppSummary | null>(null);

  const reload = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      setState({ status: 'loaded', apps: await listAuthorizedApps(auth) });
    } catch {
      setState({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  function openInfo(app: AuthorizedAppSummary) {
    infoTargetRef.current = app.id;
    setInfoApp(app);
    setInfoDetail(null);
    getAuthorizedApp(auth, app.id)
      .then((detail) => {
        if (infoTargetRef.current === app.id) setInfoDetail(detail);
      })
      .catch((err) => {
        if (infoTargetRef.current !== app.id) return;
        infoTargetRef.current = null;
        setInfoApp(null);
        setInfoDetail(null);
        reportError(err, 'authorized-apps');
      });
  }

  function closeInfo() {
    infoTargetRef.current = null;
    setInfoApp(null);
    setInfoDetail(null);
  }

  async function confirmRevoke() {
    if (!pendingRevoke) return;
    setRevokingId(pendingRevoke.id);
    try {
      await revokeAuthorizedApp(auth, pendingRevoke.id);
      setState((prev) => (prev.status === 'loaded' ? { status: 'loaded', apps: prev.apps.filter((app) => app.id !== pendingRevoke.id) } : prev));
      toast.success(t('authorizedApps.revoked', { name: pendingRevoke.clientName ?? pendingRevoke.clientId }), { autoClose: true });
    } catch (err) {
      reportError(err, 'authorized-apps');
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {state.status === 'error' ? (
        <div className="flex items-center gap-3">
          <p className="text-sm text-destructive">{t('authorizedApps.loadError')}</p>
          <Button variant="ghost" size="sm" onClick={() => void reload()}>
            {t('authorizedApps.retry')}
          </Button>
        </div>
      ) : state.status === 'loaded' && state.apps.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('authorizedApps.empty')}</p>
      ) : state.status === 'loaded' ? (
        <SettingsItemGroup>
          {state.apps.map((app) => (
            <SettingsItemContainer
              key={app.id}
              title={app.clientName ?? app.clientId}
              description={new Date(app.createdAt).toLocaleString()}
              autoFitText
              icon={AppWindow}
              iconImageSrc={authorizedAppIconUrl(auth.config.cdnUrl, app.clientId)}
              iconBackgroundColor={iconBackgroundColor}
              onClick={() => openInfo(app)}
              trailing={
                <span className="flex items-center gap-1">
                  <SettingsItemIconButton
                    label={t('authorizedApps.revoke')}
                    icon={Unlink}
                    loading={revokingId === app.id}
                    onClick={() => setPendingRevoke(app)}
                    className="hover:bg-destructive/10 hover:text-destructive"
                  />
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                </span>
              }
            />
          ))}
        </SettingsItemGroup>
      ) : null}

      {infoApp && (
        <AuthorizedAppInfoDialog
          open={infoApp !== null}
          onOpenChange={(open) => {
            if (!open) closeInfo();
          }}
          app={infoApp}
          detail={infoDetail}
          iconSrc={authorizedAppIconUrl(auth.config.cdnUrl, infoApp.clientId)}
        />
      )}

      <ConfirmDialog
        open={pendingRevoke !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRevoke(null);
        }}
        title={t('authorizedApps.revokeConfirm.title')}
        description={t('authorizedApps.revokeConfirm.description', {
          name: pendingRevoke?.clientName ?? pendingRevoke?.clientId ?? '',
        })}
        confirmLabel={t('authorizedApps.revokeConfirm.confirm')}
        cancelLabel={t('authorizedApps.revokeConfirm.cancel')}
        onConfirm={confirmRevoke}
      />
    </div>
  );
}
