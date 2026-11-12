import { getLocale, getTranslations } from 'next-intl/server';
import type { AdminShopPackage } from '@/types/admin/admin-shop-package';
import ShopPackageActiveToggle from '@/ui/components/admin/shop/shop-package-active-toggle';
import { DEFAULT_LOCALE, Locale } from '@i18n/i18n.config';
import AdminCard from '@/ui/components/admin/card/admin-card';

type ShopPackageCardProps = {
  shopPackage: AdminShopPackage;
};

export async function ShopPackageCard({
  shopPackage,
}: ShopPackageCardProps) {
  const t = await getTranslations('Admin.Shop.ShopPackage');
  const tCommon = await getTranslations('Shop.ShopPackageCommon');
  const locale = (await getLocale()) as Locale;

  const translation =
    shopPackage.translations[locale] ??
    shopPackage.translations[DEFAULT_LOCALE];

  return (
    <AdminCard
      showActions={true}
      editHref={`/admin/shop/${shopPackage.id}/edit`}
    >
      <h2>{translation?.title ?? 'Untitled package'}</h2>

      {translation?.description && <p>{translation.description}</p>}

      <p>
        {tCommon('credits')}: {shopPackage.credits}
      </p>

      <p>
        {tCommon('price')}: {(shopPackage.priceInCents / 100).toLocaleString(
          locale,
          {
            style: 'currency',
            currency: 'EUR',
          },
        )}
      </p>

      <p>
        {t('status')}:{' '}
        {shopPackage.isActive ? t('active') : t('inactive')}
      </p>

      <ShopPackageActiveToggle
        packageId={shopPackage.id}
        isActive={shopPackage.isActive}
      />

      <p>
        {t('eligibility')}:{' '}
        {t(`eligibilityTypes.${shopPackage.eligibilityType}`)}
      </p>

      {shopPackage.startsAt && (
        <p>
          {t('startsAt')}:{' '}
          {new Date(shopPackage.startsAt).toLocaleString(locale, {
            dateStyle: 'short',
            timeStyle: 'short',
          })}
        </p>
      )}

      {shopPackage.endsAt && (
        <p>
          {t('endsAt')}:{' '}
          {new Date(shopPackage.endsAt).toLocaleString(locale, {
            dateStyle: 'short',
            timeStyle: 'short',
          })}
        </p>
      )}
    </AdminCard>
  );
}