'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Dialog, DialogBackdrop, DialogClose, DialogPopup, DialogPortal, DialogTitle } from '@karasu-lab/ui';
import { CopyField } from '@/components/copy-field';
import { rotateOAuthClientSecret } from '@/lib/api/developer';
import { useAuthClient } from '@/lib/auth/client';

interface RotateSecretDialogProps {
  open: boolean;
  onOpenChange: (_open: boolean) => void;
  clientId: string;
  clientName: string;
}

export function RotateSecretDialog({ open, onOpenChange, clientId, clientName }: RotateSecretDialogProps) {
  const auth = useAuthClient();
  const t = useTranslations();
  const [loading, setLoading] = useState(false);
  const [newSecret, setNewSecret] = useState<string | null>(null);

  function handleClose() {
    onOpenChange(false);
    setNewSecret(null);
  }

  async function handleConfirm() {
    setLoading(true);
    try {
      const { client_secret: secret } = await rotateOAuthClientSecret(auth, clientId);
      setNewSecret(secret);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogBackdrop />
        <DialogPopup className="max-w-md w-full p-6 space-y-4">
          <DialogTitle>{t('settings.developer.rotateSecretConfirm.title')}</DialogTitle>

          {newSecret === null ? (
            <>
              <p className="text-sm text-muted-foreground">{t('settings.developer.rotateSecretConfirm.description', { name: clientName })}</p>
              <div className="flex justify-end gap-2">
                <DialogClose
                  render={
                    <Button variant="ghost" onClick={handleClose}>
                      {t('settings.developer.rotateSecretConfirm.cancel')}
                    </Button>
                  }
                />
                <Button variant="destructive" disabled={loading} onClick={handleConfirm}>
                  {t('settings.developer.rotateSecretConfirm.confirm')}
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">{t('settings.developer.dialog.secretNotice')}</p>
              <CopyField value={newSecret} />
              <div className="flex justify-end gap-2">
                <Button onClick={handleClose}>{t('settings.developer.dialog.done')}</Button>
              </div>
            </>
          )}
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}
