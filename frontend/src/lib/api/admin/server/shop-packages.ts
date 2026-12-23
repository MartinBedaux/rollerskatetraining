import 'server-only';

import { apiServer } from '../../server';
import type { AdminShopPackage } from '../../../../types/admin/admin-shop-package';

export async function getAdminShopPackages(): Promise<AdminShopPackage[]> {
  const response = await apiServer('/admin/shop-packages', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch shop packages');
  }

  return response.json();
}

export async function getAdminShopPackage(id: string): Promise<AdminShopPackage> {
  const response = await apiServer(`/admin/shop-packages/${id}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch shop package');
  }

  return response.json();
}