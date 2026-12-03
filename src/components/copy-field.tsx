'use client';

import { useTranslations } from 'next-intl';
import { FaCheck } from 'react-icons/fa6';
import { Button, Input } from '@karasu-lab/ui';
import { ButtonGroup } from '@/components/ui/button-group';
import { useClipboard } from '@/lib/clipboard';

export function CopyField({ value }: { value: string }) {
  const t = useTranslations('settings.developer.dialog');
  const { copy, copiedText } = useClipboard();
  const copied = copiedText === value;

  return (
    <ButtonGroup>
      <Input readOnly value={value} className="font-mono text-xs" />
      <Button type="button" variant="outline" onClick={() => void copy(value)}>
        {copied && <FaCheck className="text-green-600" />}
        {t(copied ? 'copied' : 'copy')}
      </Button>
    </ButtonGroup>
  );
}
