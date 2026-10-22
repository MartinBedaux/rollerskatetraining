'use client';

import { useState } from 'react';
import Button from '../button';
import { resendVerificationEmail } from '@/lib/api/client/users';
import { useTranslations } from 'next-intl';
import { useFeedback } from '@/ui/components/feedback/use-feedback';

interface EmailVerificationNoticeProps {
  emailVerified: boolean;
}

export default function EmailVerificationNotice({ emailVerified }: EmailVerificationNoticeProps) {
  const [disabled, setDisabled] = useState(false);

  const { showToast, runWithLoading } = useFeedback();

  const t = useTranslations('EmailVerificationNotice');

  if (emailVerified) {
    return null;
  }
  
  async function handleClick() {
    const result = await runWithLoading(() => resendVerificationEmail());

    if (result.success) {
      showToast({ type: 'success', message: t('newVerfificationMailSent') });
      setDisabled(true);
    } else {
      showToast({ type: 'error', message: t('somethingWentWrong') });
    }
  }

  return (
    <section className="bg-gray-100 p-4 border border-gray-300">
      <h2>{t('title')}</h2>
      <p>{t('description')}</p>
      <Button 
        label={t('button')}
        onClick={handleClick}
        disabled={disabled}
      />
    </section>
  );
}