import type { Metadata } from 'next';
import { settingsPageMetadata } from '@/lib/settings-page-metadata';
import { SettingsLayoutClient } from './layout-client';
import { settingsMeta } from './meta';

export function generateMetadata(): Promise<Metadata> {
  return settingsPageMetadata(settingsMeta);
}

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <SettingsLayoutClient>{children}</SettingsLayoutClient>;
}
