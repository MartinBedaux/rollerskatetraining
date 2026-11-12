'use client';

import { useState } from 'react';
import { resetPassword } from '../../../../lib/api/client/users';
import { useParams, useRouter } from 'next/navigation';
import Input from '../../../../components/input';
import Button from '../../../../components/button';
import type { SubmitEvent } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../../../../components/feedback/use-feedback';

export default function ResetPasswordPage() {
  const params = useParams();
  const token = params.token as string;
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showToast, runWithLoading } = useFeedback();
  
  const t = useTranslations('ResetPasswordPage');
  const tUser = useTranslations('Common.User');

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    
    if (password !== passwordConfirmation) {
      showToast({ type: 'error', message: tUser('passwordsDoNotMatch') });
      return;
    }

    setLoading(true);  

    try {
      const response = await runWithLoading(() => resetPassword(token, password));

      if (!response.success) {
        showToast({ type: 'error', message: t('invalidResetToken') });
        return;
      }

      router.push('/login?passwordReset=true');
    } catch {
      showToast({ type: 'error', message: t('passwordResetFailed') });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>{t('title')}</h1>

      <form onSubmit={handleSubmit}>
        <Input 
          id="password"
          label={tUser('password')}
          type="password"
          value={password}
          onChange={setPassword}
          required
        />

        <Input 
          id="passwordConfirmation"
          label={tUser('passwordConfirmation')}
          type="password"
          value={passwordConfirmation}
          onChange={setPasswordConfirmation}
          required
        />

        <Button
          label={loading ? '...' : t('resetPassword')}
          type="submit"
          disabled={loading}>
        </Button>
      </form>

      <p>
        <Link href="/login">{t('goToLogin')}</Link>
      </p>

      <p>
        <Link href="/forgot-password">{t('forgotPassword')}</Link>
      </p>
    </>
  );
}
