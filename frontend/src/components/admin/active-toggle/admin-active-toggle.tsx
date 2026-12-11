'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import Button from '../../button';
import { useFeedback } from '../../feedback/use-feedback';

interface AdminActiveToggleProps {
  isActive: boolean;
  onToggle: (isActive: boolean) => Promise<void>;
  translationNamespace: string;
}

export default function AdminActiveToggle({
  isActive,
  onToggle,
  translationNamespace,
}: AdminActiveToggleProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const t = useTranslations(translationNamespace);
  const tForm = useTranslations('Common.Form');

  const { showToast, showDialog, runWithLoading } = useFeedback();

  async function handleToggle() {
    setLoading(true);

    try {
      await runWithLoading(() => onToggle(!isActive));

      showToast({
        type: 'success',
        message: isActive ? t('successDeactivate') : t('successActivate'),
      });

      router.refresh();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : t('errorUpdate');

      showDialog({
        type: 'error',
        title: tForm('error'),
        message: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      label={
        loading
          ? tForm('saving')
          : isActive
            ? t('deactivate')
            : t('activate')
      }
      type="button"
      onClick={handleToggle}
      disabled={loading}
    />
  );
}