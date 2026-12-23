import { getLocale } from 'next-intl/server';
import type { AdminRegistrationSource } from '../../../types/admin/admin-registration-source';
import { DEFAULT_LOCALE, type Locale } from '@i18n/i18n.config';
import RegistrationSourceActiveToggle from './registration-source-active-toggle';
import AdminCard from '../card/admin-card';

type Props = {
  registrationSource: AdminRegistrationSource;
  showActions?: boolean;
};

export async function RegistrationSourceCard({
  registrationSource,
  showActions = true,
}: Props) {
  const locale = (await getLocale()) as Locale;

  const translation =
    registrationSource.translations.find((item) => item.locale === locale) ??
    registrationSource.translations.find(
      (item) => item.locale === DEFAULT_LOCALE,
    );

  return (
    <AdminCard
      showActions={showActions}
      editHref={`/admin/settings/registration-sources/${registrationSource.id}/edit`}
      actions={
        <RegistrationSourceActiveToggle
          registrationSourceId={registrationSource.id}
          isActive={registrationSource.isActive}
        />
      }
    >
      <div className="font-semibold">{translation?.name ?? ''}</div>
    </AdminCard>
  );
}