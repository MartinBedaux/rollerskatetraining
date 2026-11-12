import { getShopPackages } from '../../../lib/api/server/shop-packages';
import ShopPackageCard from '../../../components/shop/shop-package-card';
import { getTranslations } from 'next-intl/server';

export default async function ShopPage() {
  const packages = await getShopPackages();

  const t = await getTranslations('Shop');

  return (
    <>
      <h1>{t('title')}</h1>

      {packages.length === 0 ? (
        <p>No packages are currently available.</p>
      ) : (
        <ul>
          {packages.map((shopPackage) => (
            <li key={shopPackage.id}>
              <ShopPackageCard shopPackage={shopPackage} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
