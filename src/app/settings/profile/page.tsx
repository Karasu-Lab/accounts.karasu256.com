import type { Metadata } from 'next';
import { ProfileSection } from '@/components/auth/settings/profile-section';
import { settingsPageMetadata } from '@/lib/settings-page-metadata';
import { profileMeta } from './meta';

export function generateMetadata(): Promise<Metadata> {
  return settingsPageMetadata(profileMeta);
}

export default function ProfilePage() {
  return <ProfileSection />;
}
