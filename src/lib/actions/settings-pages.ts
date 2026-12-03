'use server';

import { getTranslations } from 'next-intl/server';
import { activeSessionsMeta } from '@/app/settings/active-sessions/meta';
import { authorizedAppsMeta } from '@/app/settings/authorized-apps/meta';
import { debugMeta } from '@/app/settings/debug/meta';
import { developerMeta } from '@/app/settings/developer/meta';
import { linkingMeta } from '@/app/settings/linking/meta';
import { settingsMeta } from '@/app/settings/meta';
import { profileMeta } from '@/app/settings/profile/meta';
import { securityMeta } from '@/app/settings/security/meta';
import type { SettingsPageInfo } from '@/lib/settings-page';

const pages = [settingsMeta, profileMeta, securityMeta, linkingMeta, authorizedAppsMeta, activeSessionsMeta, developerMeta, debugMeta];

export async function loadSettingsPages(): Promise<SettingsPageInfo[]> {
  const t = await getTranslations();
  return pages.map(({ titleKey, descriptionKey, ...page }) => ({
    ...page,
    title: t(titleKey),
    description: descriptionKey ? t(descriptionKey) : undefined,
  }));
}
