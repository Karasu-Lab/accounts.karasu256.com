import type { Metadata } from 'next';
import { SettingsMenu } from '@/components/settings/settings-menu';
import { settingsPageMetadata } from '@/lib/settings-page-metadata';
import { settingsMeta } from './meta';

export function generateMetadata(): Promise<Metadata> {
  return settingsPageMetadata(settingsMeta);
}

export default function SettingsPage() {
  return <SettingsMenu />;
}
