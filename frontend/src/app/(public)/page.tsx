import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { getAuthenticatedUser } from '../../lib/auth/auth';

export default async function HomePage() {
  const user = await getAuthenticatedUser();

  if (user) {
    redirect('/dashboard');
  }

  const t = await getTranslations('HomePage');

  return (
    <h1>{t('title')}</h1>
  );
}