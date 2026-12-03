'use client';

import { AppWindow, Bug, Code2, ExternalLink, Link as LinkIcon, LogOut, MonitorSmartphone, Pencil, Settings, Shield, User, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { SettingsPageGroup, SettingsPageIcon } from '@/lib/settings-page';
import { SettingsItemContainer, SettingsItemGroup } from './settings-item-container';
import { useSettingsMenu } from './settings-menu-context';
import { useSettingsPages } from './settings-pages-context';
import { useSettingsUser } from './user-context';

const ICONS: Record<SettingsPageIcon, LucideIcon> = {
  user: User,
  shield: Shield,
  link: LinkIcon,
  'app-window': AppWindow,
  'monitor-smartphone': MonitorSmartphone,
  code: Code2,
  bug: Bug,
  settings: Settings,
};

const LISTED_GROUPS: SettingsPageGroup[] = ['account', 'tools'];

export function SettingsMenu() {
  const t = useTranslations();
  const { user, ready } = useSettingsUser();
  const { appUrl, onSignOut } = useSettingsMenu();
  const pages = useSettingsPages();
  const profile = pages.find((page) => page.group === 'profile');

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8">
      {ready && profile && (
        <SettingsItemGroup>
          <SettingsItemContainer
            href={profile.href}
            icon={ICONS[profile.icon]}
            iconImageSrc={user.image ?? undefined}
            iconBackgroundColor={profile.iconBackgroundColor}
            title={user.name || user.email || user.id}
            description={user.email}
            arrowIcon={Pencil}
            autoFitText
          />
        </SettingsItemGroup>
      )}

      {LISTED_GROUPS.map((group) => (
        <SettingsItemGroup key={group}>
          {pages
            .filter((page) => page.group === group)
            .map((page) => (
              <SettingsItemContainer
                key={page.href}
                href={page.href}
                icon={ICONS[page.icon]}
                iconBackgroundColor={page.iconBackgroundColor}
                title={page.title}
                description={page.description}
              />
            ))}
        </SettingsItemGroup>
      ))}

      {ready && (
        <SettingsItemGroup>
          <SettingsItemContainer icon={ExternalLink} title={t('settings.backToApp')} href={appUrl} />
          <SettingsItemContainer icon={LogOut} iconBackgroundColor="#dc2626" title={t('settings.signOut')} onClick={() => onSignOut()} />
        </SettingsItemGroup>
      )}
    </div>
  );
}
