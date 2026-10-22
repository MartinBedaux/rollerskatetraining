import { getTranslations } from 'next-intl/server';

export default async function AdminPage() {
  const t = await getTranslations('Admin.AdminPage');

  return (
    <main>
      <h1>{t('title')}</h1>
    </main>
  );
}