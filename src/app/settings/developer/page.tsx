import type { Metadata } from 'next';
import { DeveloperSection } from '@/components/settings/developer-section';
import { settingsPageMetadata } from '@/lib/settings-page-metadata';
import { developerMeta } from './meta';
import { StoreProvider } from './store-provider';

export function generateMetadata(): Promise<Metadata> {
  return settingsPageMetadata(developerMeta);
}

export default function DeveloperPage() {
  return (
    <div className="space-y-6">
      <StoreProvider>
        <DeveloperSection />
      </StoreProvider>
    </div>
  );
}
