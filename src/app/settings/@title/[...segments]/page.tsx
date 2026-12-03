import { HeaderTitle } from '@/components/settings/header-title';
import { settingsMeta } from '../../meta';

export default async function SegmentTitle({ params }: { params: Promise<{ segments: string[] }> }) {
  const { segments } = await params;
  return <HeaderTitle pathname={`${settingsMeta.href}/${segments.join('/')}`} />;
}
