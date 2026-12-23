import { getTranslations } from 'next-intl/server';

export default async function AdminPage() {
  const t = await getTranslations('Admin.AdminPage');

  return (
    <h1>{t('title')}</h1>
  );
}