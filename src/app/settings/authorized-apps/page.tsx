import type { Metadata } from 'next';
import { settingsPageMetadata } from '@/lib/settings-page-metadata';
import { AuthorizedAppsClient } from './client';
import { authorizedAppsMeta } from './meta';

export function generateMetadata(): Promise<Metadata> {
  return settingsPageMetadata(authorizedAppsMeta);
}

export default function AuthorizedAppsPage() {
  return <AuthorizedAppsClient />;
}
