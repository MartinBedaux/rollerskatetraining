
'use client';

import { useTranslations } from 'next-intl';
import Button from '../components/button';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('ErrorPage');

  return (
    <main className="flex flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">{t('title')}</h1>

      <p>{t('message')}</p>

      <Button
        label={t('retry')}
        onClick={reset}
      />
    </main>
  );
}
