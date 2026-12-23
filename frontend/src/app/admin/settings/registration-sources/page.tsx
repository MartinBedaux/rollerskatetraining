
import Link from 'next/link';
import { getAdminRegistrationSources } from '../../../../lib/api/admin/server/registration-sources';
import { getTranslations } from 'next-intl/server';
import RegistrationSourceList from '../../../../components/admin/registration-sources/registration-source-list';
import { RegistrationSourceCard } from '../../../../components/admin/registration-sources/registration-source-card';

export default async function AdminRegistrationSourcesPage() {
  const registrationSources = await getAdminRegistrationSources();
  const t = await getTranslations('Admin.RegistrationSources.AdminRegistrationSourcesPage');

  return (
    <>
      <h1>{t('title')}</h1>

      <div className="my-4">
        <Link
          href="/admin/settings/registration-sources/add"
          className="inline-block rounded bg-gray-500 px-4 py-2 font-bold text-white hover:bg-gray-700 focus:outline-none focus:shadow-outline"
        >
          {t('addRegistrationSource')}
        </Link>
      </div>

      {registrationSources.length === 0 ? (
        <p>{t('noRegistrationSourcesAvailable')}</p>
      ) : (
        <RegistrationSourceList
          registrationSources={registrationSources.map((registrationSource) => ({
            id: registrationSource.id,
            isOther: registrationSource.isOther,
            card: (
              <RegistrationSourceCard
                key={registrationSource.id}
                registrationSource={registrationSource}
              />
            ),
          }))}
        />
      )}
    </>
  );
}
