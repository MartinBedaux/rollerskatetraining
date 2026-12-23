'use client';

import { useState } from 'react';
import Button from '../button';
import { resendVerificationEmail } from '../../lib/api/client/users';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../feedback/use-feedback';
import { ApiError } from '../../lib/api/client';

interface EmailVerificationNoticeProps {
  emailVerified: boolean;
}

export default function EmailVerificationNotice({ emailVerified }: EmailVerificationNoticeProps) {
  const [isDisabled, setIsDisabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { showToast, runWithLoading } = useFeedback();

  const t = useTranslations('EmailVerificationNotice');

  if (emailVerified) {
    return null;
  }
  
  async function handleClick() {
    setIsLoading(true);

    try {
      const result = await runWithLoading(() => resendVerificationEmail());

      if (result.success) {
        showToast({
          type: 'success',
          message: t('newVerificationMailSent'),
        });
        setIsDisabled(true);
      } else {
        showToast({
          type: 'error',
          message: t('somethingWentWrong'),
          autoCloseMs: 0,
        });
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) {
        showToast({
          type: 'error',
          message: t('tooManyRequests'),
          autoCloseMs: 0,
        });
      } else {
        showToast({
          type: 'error',
          message: t('somethingWentWrong'),
          autoCloseMs: 0,
        });
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="bg-gray-100 p-4 border border-gray-300">
      <h2 id="email-verification-title">{t('title')}</h2>
      <p>{t('description')}</p>
      <Button 
        label={t('button')}
        onClick={handleClick}
        disabled={isDisabled}
        loading={isLoading}
      />
    </section>
  );
}