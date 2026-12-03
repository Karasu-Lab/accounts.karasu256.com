import type { Metadata } from 'next';
import { settingsPageMetadata } from '@/lib/settings-page-metadata';
import { ActiveSessionsClient } from './client';
import { activeSessionsMeta } from './meta';

export function generateMetadata(): Promise<Metadata> {
  return settingsPageMetadata(activeSessionsMeta);
}

export default function ActiveSessionsPage() {
  return <ActiveSessionsClient />;
}
