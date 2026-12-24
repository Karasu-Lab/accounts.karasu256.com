'use client';

import { useMemo } from 'react';
import { Globe, KeyRound, Mail, MonitorSmartphone, Unlink, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { SettingsItemContainer, SettingsItemIconButton } from '@/components/settings/settings-item-container';
import type { ActiveSessionListItem } from '@/lib/session-schemas';

function useProviderIcons(): Record<string, { icon: LucideIcon; iconBackgroundColor: string }> {
  return useMemo(
    () => ({
      google: { icon: Globe, iconBackgroundColor: '#4285f4' },
      github: { icon: Globe, iconBackgroundColor: '#24292f' },
      microsoft: { icon: Globe, iconBackgroundColor: '#00adef' },
      twitter: { icon: Globe, iconBackgroundColor: '#000000' },
      discord: { icon: Globe, iconBackgroundColor: '#5865f2' },
      xbox: { icon: Globe, iconBackgroundColor: '#107c10' },
      credential: { icon: Mail, iconBackgroundColor: '#2563eb' },
      passkey: { icon: KeyRound, iconBackgroundColor: '#9333ea' },
    }),
    []
  );
}

export function useSessionProvider(session: ActiveSessionListItem | null) {
  const t = useTranslations();
  const providerIcons = useProviderIcons();
  const providerId = session?.source?.providerId ?? null;
  const key = `activeSessions.sources.${providerId}`;
  const { icon = MonitorSmartphone, iconBackgroundColor = '#64748b' } = providerIcons[providerId ?? ''] ?? {};
  return {
    name: providerId && t.has(key) ? t(key) : t('activeSessions.sources.unknown'),
    icon,
    iconBackgroundColor,
  };
}

interface ActiveSessionItemProps {
  session: ActiveSessionListItem;
  current: boolean;
  revoking: boolean;
  onRevoke: (session: ActiveSessionListItem) => void;
}

export function ActiveSessionItem({ session, current, revoking, onRevoke }: ActiveSessionItemProps) {
  const t = useTranslations();
  const { name, icon, iconBackgroundColor } = useSessionProvider(session);

  const { platform, application } = session.client;
  const parts = [
    ...(platform ? [t(`activeSessions.platforms.${platform}`)] : []),
    ...(application ? [t(`activeSessions.applications.${application}`)] : []),
    `${t('activeSessions.createdAt')}: ${new Date(session.createdAt).toLocaleString()}`,
  ];
  if (session.ipAddress) parts.push(session.ipAddress);
  if (current) parts.push(t('activeSessions.current'));

  return (
    <SettingsItemContainer
      title={name}
      description={parts.join(' • ')}
      icon={icon}
      iconBackgroundColor={iconBackgroundColor}
      disabled={current}
      trailing={
        current ? undefined : (
          <SettingsItemIconButton
            label={t('activeSessions.revoke')}
            icon={Unlink}
            loading={revoking}
            onClick={() => onRevoke(session)}
            className="hover:bg-destructive/10 hover:text-destructive"
          />
        )
      }
    />
  );
}
