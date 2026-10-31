import type { ShopPackage } from '@/types/shop-package';
import Card from '@/ui/components/card/card';
import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';

type ShopPackageCardProps = {
  shopPackage: ShopPackage;
};

export default async function ShopPackageCard({
  shopPackage,
}: ShopPackageCardProps) {
  const locale = await getLocale();
  const t = await getTranslations('Shop.ShopPackageCard');
  const tCommon = await getTranslations('Shop.ShopPackageCommon');

  return (
    <Card>
      <div>
        <h2 className="text-lg font-semibold">
          {shopPackage.title}
        </h2>

        {shopPackage.description && (
          <p>{shopPackage.description}</p>
        )}
      </div>

      <div>
        <p>{tCommon('credits')}: {shopPackage.credits}</p>
        <p>
          {tCommon('price')}: {(shopPackage.priceInCents / 100).toLocaleString(locale, {
            style: 'currency',
            currency: 'EUR',
          })}
        </p>
      </div>

      <Link
        href={`/shop/${shopPackage.id}`}
        className="inline-flex items-center justify-center bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline cursor-pointer"
      >
        {t('choosePackage')}
      </Link>
    </Card>
  );
}