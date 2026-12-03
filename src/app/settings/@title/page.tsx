import { HeaderTitle } from '@/components/settings/header-title';
import { settingsMeta } from '../meta';

export default function RootTitle() {
  return <HeaderTitle pathname={settingsMeta.href} />;
}
