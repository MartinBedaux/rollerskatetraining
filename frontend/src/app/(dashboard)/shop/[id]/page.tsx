import { getShopPackage } from '../../../../lib/api/server/shop-packages';
import Button from '../../../../components/button';
import Card from '../../../../components/card/card';
import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import CheckoutButton from '../../../../components/shop/checkout-button';

type ShopPackagePageProps = {
  params: Promise<{ 
    id: string
  }>;
};

export default async function ShopPackagePage({
  params,
}: ShopPackagePageProps) {
  const { id } = await params;
  const shopPackage = await getShopPackage(id);
  const locale = await getLocale();

  const t = await getTranslations('Shop.ShopPackagePage');
  const tCommon = await getTranslations('Shop.ShopPackageCommon');

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        {t('title')}
      </h1>

      <Card>
        <div>
          <h2 className="text-lg font-semibold">
            {shopPackage.title}
          </h2>

          {shopPackage.description && (
            <p>{shopPackage.description}</p>
          )}
        </div>

        <div className="space-y-2 mt-4">
          <p>
            {tCommon('credits')}: {shopPackage.credits}
          </p>

          <p className="text-xl font-bold">
            {tCommon('price')}: {(shopPackage.priceInCents / 100).toLocaleString(locale, {                style: 'currency',
                currency: 'EUR',
              },
            )}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline cursor-pointer"
          >
            {t('backToShop')}
          </Link>

          <CheckoutButton shopPackageId={shopPackage.id} />
        </div>
      </Card>
    </div>
  );
}