import { activeSessionsMeta } from '@/app/settings/active-sessions/meta';
import { authorizedAppsMeta } from '@/app/settings/authorized-apps/meta';
import { debugMeta } from '@/app/settings/debug/meta';
import { developerMeta } from '@/app/settings/developer/meta';
import { linkingMeta } from '@/app/settings/linking/meta';
import { settingsMeta } from '@/app/settings/meta';
import { profileMeta } from '@/app/settings/profile/meta';
import { securityMeta } from '@/app/settings/security/meta';

export const settingsPages = [settingsMeta, profileMeta, securityMeta, linkingMeta, authorizedAppsMeta, activeSessionsMeta, developerMeta, debugMeta];
