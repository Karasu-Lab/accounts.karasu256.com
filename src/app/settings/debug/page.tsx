import type { Metadata } from 'next';
import { FlagsClientProvider } from '@/components/flags-client-provider';
import { getApiMeta, type ApiMeta } from '@/lib/api/api-client';
import { settingsPageMetadata } from '@/lib/settings-page-metadata';
import { DebugClient } from './client';
import { debugMeta } from './meta';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Promise<Metadata> {
  return settingsPageMetadata(debugMeta);
}

async function loadApiMeta(): Promise<ApiMeta | null> {
  try {
    return await getApiMeta();
  } catch {
    return null;
  }
}

export default async function DebugPage() {
  return (
    <FlagsClientProvider keys={['testFlag']}>
      <DebugClient apiMeta={await loadApiMeta()} />
    </FlagsClientProvider>
  );
}
