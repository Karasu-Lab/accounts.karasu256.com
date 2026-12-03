'use server';

import { getTranslations } from 'next-intl/server';
import type { SettingsPageInfo } from '@/lib/settings-page';
import { settingsPages } from '@/lib/settings-pages';

export async function loadSettingsPages(): Promise<SettingsPageInfo[]> {
  const t = await getTranslations();
  return settingsPages.map(({ titleKey, descriptionKey, ...page }) => ({
    ...page,
    title: t(titleKey),
    description: descriptionKey ? t(descriptionKey) : undefined,
  }));
}
