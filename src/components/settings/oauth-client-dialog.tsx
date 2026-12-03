'use client';

import type { OAuthClientCreated, OAuthClientSummary } from '@/lib/api/developer';
import type { OAuthClientFormValues } from '@/app/settings/developer/schema';
import type { Save } from '@/lib/store';
import { SettingsDialog } from './settings-dialog';
import { useOAuthClientDialog } from './use-oauth-client-dialog';

interface OAuthClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client?: OAuthClientSummary;
  loadingClient?: boolean;
  onSave: Save<OAuthClientSummary, OAuthClientFormValues, OAuthClientCreated>;
  onSaved: (client: OAuthClientCreated) => void;
}

export function OAuthClientDialog({ open, onOpenChange, client, loadingClient, onSave, onSaved }: OAuthClientDialogProps) {
  const { spec, done } = useOAuthClientDialog({ open, onOpenChange, client, loadingClient, onSave, onSaved });

  return <SettingsDialog spec={spec} open={open} onOpenChange={onOpenChange} done={done} />;
}
