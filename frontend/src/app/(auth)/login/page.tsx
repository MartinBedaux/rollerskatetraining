'use client';

import { useState } from 'react';
import { login } from '../../../lib/api/client/users';
import { useRouter, useSearchParams } from 'next/navigation';
import Input from '../../../components/input';
import Button from '../../../components/button';
import type { SubmitEvent } from 'react';
import Link from 'next/link';
import { getSafeReturnUrl } from '../../../lib/auth/return-url';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../../../components/feedback/use-feedback';
import { ApiError } from '../../../lib/api/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast, runWithLoading } = useFeedback();

  const t = useTranslations('LoginPage');
  const tUser = useTranslations('Common.User');

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    setLoading(true);

    try {
      await runWithLoading(() => login(email, password));

      const returnUrl = getSafeReturnUrl(
        searchParams.get('returnUrl'),
      );

      router.replace(returnUrl);
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) {
        showToast({
          type: 'error',
          message: t('accountTemporarilyLocked'),
          autoCloseMs: 0,
        });
      } else {
        showToast({
          type: 'error',
          message: t('loginFailed'),
          autoCloseMs: 0,
        });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>{t('title')}</h1>

      {searchParams.get('passwordReset') === 'true' && (
        <p role="status">{t('passwordResetSuccess')}</p>
      )}

      {searchParams.get('registrationSuccess') === 'true' && (
        <p role="status">{t('registrationSuccess')}</p>
      )}

      <form onSubmit={handleSubmit}>
        <Input 
          id="email" 
          label={tUser('email')} 
          type="email" 
          value={email} 
          onChange={setEmail} 
          autoComplete="username"
          required />

        <Input 
          id="password" 
          label={tUser('password')} 
          type="password" 
          value={password} 
          onChange={setPassword}
          autoComplete="current-password"
          required />

        <Button
          label={t('title')}
          type="submit"
          loading={loading}>
        </Button>

        <p>
          <Link href="/forgot-password">{t('forgotPassword')}?</Link>
        </p>
      </form>
    </>
  );
}
