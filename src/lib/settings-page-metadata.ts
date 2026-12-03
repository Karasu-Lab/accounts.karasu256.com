import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { SettingsPageMeta } from '@/lib/settings-page';

export async function settingsPageMetadata(meta: SettingsPageMeta): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t(meta.titleKey) };
}
