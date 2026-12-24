'use client';

import { useState } from 'react';
import { forgotPassword } from '../../../lib/api/client/users';
import Input from '../../../components/input';
import Button from '../../../components/button';
import type { SubmitEvent } from 'react';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../../../components/feedback/use-feedback';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { showToast, runWithLoading } = useFeedback();

  const t = useTranslations('ForgotPasswordPage');
  const tUser = useTranslations('Common.User');

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    setLoading(true);

    try {
      const response = await runWithLoading(() => forgotPassword(email));

      if (!response.success) {
        showToast({
          type: 'error',
          message: t('passwordResetFailed'),
          autoCloseMs: 0,
        });
        return;
      }

      showToast({
        type: 'success',
        message: t('passwordResetSent'),
      });
    } catch {
      showToast({
        type: 'error',
        message: t('passwordResetFailed'),
        autoCloseMs: 0,
      })
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>{t('title')}</h1>

      <form onSubmit={handleSubmit}>
        <Input
          id="email"
          label={tUser('email')}
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          required
        />
        
        <Button
          label={t('resetPassword')}
          type="submit"
          loading={loading}>
        </Button>
      </form>  
    </>
  );
}