'use client';

import { useState } from 'react';
import { resetPassword } from '../../../../lib/api/client/users';
import { ApiError } from '../../../../lib/api/client';
import { useParams, useRouter } from 'next/navigation';
import Button from '../../../../components/button';
import type { SubmitEvent } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../../../../components/feedback/use-feedback';
import PasswordInput from '../../../../components/password/password-input';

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
  const tPasswordErrors = useTranslations('PasswordErrors');

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    
    if (password !== passwordConfirmation) {
      showToast({
        type: 'error',
        message: tUser('passwordsDoNotMatch'),
        autoCloseMs: 0
      });
      return;
    }

    setLoading(true);  

    try {
      const response = await runWithLoading(() => resetPassword(token, password));

      if (!response.success) {
        showToast({ 
          type: 'error',
          message: t('invalidResetToken'),
          autoCloseMs: 0
        });
        return;
      }

      router.push('/login?passwordReset=true');
    } catch (error) {
      if (error instanceof ApiError && error.code) {
        try {
          showToast({
            type: 'error',
            message: tPasswordErrors(error.code),
            autoCloseMs: 0,
          });
          return;
        } catch {
          // No translation available.
        }
      }

      showToast({
        type: 'error',
        message: t('passwordResetFailed'),
        autoCloseMs: 0,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>{t('title')}</h1>

      <form onSubmit={handleSubmit}>
        <PasswordInput
          id="password"
          label={tUser('password')}
          value={password}
          onChange={setPassword}
          required
          showStrength
          showRequirements
          autoComplete="new-password"
        />

        <PasswordInput
          id="passwordConfirmation"
          label={tUser('passwordConfirmation')}
          value={passwordConfirmation}
          onChange={setPasswordConfirmation}
          required
          showStrength={false}
          showRequirements={false}
          autoComplete="new-password"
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
