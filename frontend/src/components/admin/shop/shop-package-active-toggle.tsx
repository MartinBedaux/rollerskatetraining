'use client';

import { setAdminShopPackageActive } from '../../../lib/api/admin/client/shop-packages';
import AdminActiveToggle from '../active-toggle/admin-active-toggle';

interface ShopPackageActiveToggleProps {
  packageId: number;
  isActive: boolean;
}

export default function ShopPackageActiveToggle({
  packageId,
  isActive,
}: ShopPackageActiveToggleProps) {
  return (
    <AdminActiveToggle
      isActive={isActive}
      onToggle={async (nextIsActive) => {
        await setAdminShopPackageActive(packageId, nextIsActive);
      }}
      translationNamespace="Admin.Shop.ShopPackageActiveToggle"
    />
  );
}