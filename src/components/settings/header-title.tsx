import { getTranslations } from 'next-intl/server';
import { settingsMeta } from '@/app/settings/meta';
import { settingsPages } from '@/lib/settings-pages';

export async function HeaderTitle({ pathname }: { pathname: string }) {
  const t = await getTranslations();
  const page = settingsPages.find((meta) => meta.group !== 'root' && pathname.startsWith(meta.href)) ?? settingsMeta;
  return t(page.titleKey);
}
