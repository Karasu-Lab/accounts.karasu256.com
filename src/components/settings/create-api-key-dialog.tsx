'use client';

import type { ApiKeyFormValues } from '@/app/settings/developer/schema';
import type { ApiKeyCreated } from '@/lib/api/developer';
import type { Save } from '@/lib/store';
import { SettingsDialog } from './settings-dialog';
import { useCreateApiKeyDialog, type ApiKeyEditTarget } from './use-create-api-key-dialog';

interface CreateApiKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  apiKey?: ApiKeyEditTarget | null;
  loadingKey?: boolean;
  onSave: Save<ApiKeyEditTarget, ApiKeyFormValues, ApiKeyCreated | null>;
  onSaved: (key: ApiKeyCreated | null) => void;
}

export function CreateApiKeyDialog({ open, onOpenChange, apiKey, loadingKey, onSave, onSaved }: CreateApiKeyDialogProps) {
  const { spec, done } = useCreateApiKeyDialog({ open, onOpenChange, apiKey, loadingKey, onSave, onSaved });

  return <SettingsDialog spec={spec} open={open} onOpenChange={onOpenChange} done={done} />;
}
