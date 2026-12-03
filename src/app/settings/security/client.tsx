'use client';

import { PasswordSection } from '@/components/auth/settings/password-section';
import { PasskeyList } from '@/components/auth/passkey-list';
import { PasskeyCreateDialog } from '@/components/auth/passkey-create-dialog';
import { DangerZone } from '@/components/auth/settings/danger-zone';
import { useReportError } from '@/components/settings/error-context';
import { useResource } from '@/lib/resource';
import { useSettingsUser } from '@/components/settings/user-context';
import { getSecuritySettings, type SecuritySettings } from '@/lib/api/security';
import { useAuthClient } from '@/lib/auth/client';

/**
 * The security settings page, composed of editable settings items —
 * the password item, the passkey items, and the danger zone item.
 * Loading is reported to the settings shell, which presents it as
 * the spinner next to the header title.
 */
export function SecurityClient() {
  const authClientHandle = useAuthClient();
  const reportError = useReportError();
  const { user } = useSettingsUser();
  const { state, reload: refresh } = useResource<SecuritySettings>(
    'security',
    () => getSecuritySettings(authClientHandle),
    (err) => reportError(err)
  );
  const settings = state.status === 'loaded' ? state.data : null;

  const hasPasswordProvider = settings?.hasPassword ?? false;

  return (
    <div>
      <PasswordSection hasPasswordProvider={hasPasswordProvider} loading={settings === null} onPasswordSet={refresh} />
      <PasskeyList
        passkeys={settings?.passkeys ?? null}
        onChanged={refresh}
        createAction={user.email ? <PasskeyCreateDialog onSuccess={refresh} /> : undefined}
      />
      <DangerZone hasPasswordProvider={hasPasswordProvider} />
    </div>
  );
}
