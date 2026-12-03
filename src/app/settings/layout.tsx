import type { Metadata } from 'next';
import { RootProviders } from '@/components/root-providers';
import { HeaderFrame } from '@/components/settings/header-frame';
import { settingsPageMetadata } from '@/lib/settings-page-metadata';
import { SettingsLayoutClient } from './layout-client';
import { settingsMeta } from './meta';

export function generateMetadata(): Promise<Metadata> {
  return settingsPageMetadata(settingsMeta);
}

export default function SettingsLayout({ children, title }: { children: React.ReactNode; title: React.ReactNode }) {
  return (
    <RootProviders fallback={<HeaderFrame title={title} />}>
      <SettingsLayoutClient title={title}>{children}</SettingsLayoutClient>
    </RootProviders>
  );
}
