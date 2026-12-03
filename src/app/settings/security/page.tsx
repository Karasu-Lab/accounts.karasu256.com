import type { Metadata } from 'next';
import { settingsPageMetadata } from '@/lib/settings-page-metadata';
import { SecurityClient } from './client';
import { securityMeta } from './meta';

export function generateMetadata(): Promise<Metadata> {
  return settingsPageMetadata(securityMeta);
}

export default function SecurityPage() {
  return <SecurityClient />;
}
