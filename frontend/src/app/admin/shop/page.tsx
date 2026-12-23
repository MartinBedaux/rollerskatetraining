import { getAdminShopPackages } from '../../../lib/api/admin/server/shop-packages';
import { getTranslations } from 'next-intl/server';
import ShopPackageList from '../../../components/admin/shop/shop-package-list';
import { ShopPackageCard } from '../../../components/admin/shop/shop-package-card';

export default async function AdminShopPage() {
  const packages = await getAdminShopPackages();
  const t = await getTranslations('Admin.Shop.AdminShopPage');

  return (
    <>
      <h1>{t('title')}</h1>

      {packages.length === 0 ? (
        <p>{t('noPackagesAvailable')}</p>
      ) : (
        <ShopPackageList
          packages={packages.map((shopPackage) => ({
            id: shopPackage.id,
            card: (
              <ShopPackageCard
                key={shopPackage.id}
                shopPackage={shopPackage}
              />
            ),
          }))}
        />
      )}
    </>
  );
}