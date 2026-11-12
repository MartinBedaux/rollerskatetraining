import { getAdminShopPackages } from '../../../lib/api/admin/server/shop-packages';
import { getTranslations } from 'next-intl/server';
import { ShopPackageCard } from '../../../components/admin/shop/shop-package-card';

export default async function AdminShopPage() {
  const packages = await getAdminShopPackages();
  const t = await getTranslations('Admin.Shop.AdminShopPage');

  return (
    <>
      <h1>{t('title')}</h1>

      <div className="space-y-4">
        {packages.map((shopPackage) => (
          <ShopPackageCard
            key={shopPackage.id}
            shopPackage={shopPackage}
          />
        ))}
      </div>
    </>
  );
}