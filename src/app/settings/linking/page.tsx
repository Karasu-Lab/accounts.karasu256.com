import type { Metadata } from 'next';
import { connection } from 'next/server';
import { fetchOAuthProviders } from '@/lib/api/oauth-providers';
import { settingsPageMetadata } from '@/lib/settings-page-metadata';
import { linkingMeta } from './meta';
import { ProviderSectionClient } from './provider-section-client';

export function generateMetadata(): Promise<Metadata> {
  return settingsPageMetadata(linkingMeta);
}

export default async function LinkingPage() {
  await connection();
  const providers = await fetchOAuthProviders();
  return <ProviderSectionClient providers={providers} />;
}
