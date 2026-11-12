import ShopPackageForm from '../../../../../components/admin/shop/shop-package-form';
import { getAdminShopPackage } from '../../../../../lib/api/admin/server/shop-packages';

type AdminShopPackageEditPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditShopPackagePage({ params }: AdminShopPackageEditPageProps) {
  const { id } = await params;
  const shopPackage = await getAdminShopPackage(id);

  return <ShopPackageForm mode="edit" shopPackage={shopPackage} />;
}