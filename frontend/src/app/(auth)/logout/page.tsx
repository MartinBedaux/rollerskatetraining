'use client';

import { useState } from 'react';
import { logout } from '../../../lib/api/client/users';
import { useRouter } from 'next/navigation';
import Button from '../../../components/button';
import type { SubmitEvent } from 'react';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../../../components/feedback/use-feedback';

export default function LogoutPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showToast, runWithLoading } = useFeedback();
  
  const t = useTranslations('LogoutPage');

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    setLoading(true);

    try {
      const response = await runWithLoading(() => logout());

      if (!response.success) {
        showToast({
          type: 'error',
          message: t('logoutFailed'),
          autoCloseMs: 0,
        });
        return;
      }

      router.push('/');  
    } catch {
      showToast({
        type: 'error',
        message: t('logoutFailed'),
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
        <Button
          label={t('logout')}
          type="submit"
          loading={loading}>
        </Button>
      </form>
    </>
  );
}