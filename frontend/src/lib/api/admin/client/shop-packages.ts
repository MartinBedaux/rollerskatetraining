import { apiClient } from '../../client';
import type { ShopPackageEligibilityType, ShopPackageTranslations } from '../../../../types/shop-package';

export type AdminShopPackageInput = {
  translations: ShopPackageTranslations;
  credits: number;
  priceInCents: number;
  eligibilityType?: ShopPackageEligibilityType;
  isActive?: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
};

export async function createAdminShopPackage(
  shopPackage: AdminShopPackageInput,
) {
  console.log(shopPackage);
  const response = await apiClient('/admin/shop-packages', {
    method: 'POST',
    body: JSON.stringify(shopPackage),
  });

  console.log(response);

  return response.json();
}

export async function updateAdminShopPackage(
  packageId: number,
  shopPackage: Partial<AdminShopPackageInput>,
) {
  const response = await apiClient(`/admin/shop-packages/${packageId}`, {
    method: 'PATCH',
    body: JSON.stringify(shopPackage),
  });

  return response.json();
}

export async function setAdminShopPackageActive(
  packageId: number,
  isActive: boolean,
) {
  const response = await apiClient(`/admin/shop-packages/${packageId}/active`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  });

  return response.json();
}