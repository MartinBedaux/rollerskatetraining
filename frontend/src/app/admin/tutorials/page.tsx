// import { getTranslations } from 'next-intl/server';

export default async function AdminTutorialsPage() {
  // const t = await getTranslations('Admin.Shop.AdminShopPage');

  // temporary translations
  const translations = {
    title: 'Tutorials',
  };

  const t = (key: keyof typeof translations) => translations[key];

  return (
    <>
      <h1>{t('title')}</h1>

      <div className="space-y-4">
        In future, this page/section can be used to add/edit tutorials.
      </div>
    </>
  );
}