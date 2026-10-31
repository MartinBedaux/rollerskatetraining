import 'server-only';
import { getLocale } from 'next-intl/server';
import { apiServer } from '@/lib/api/server';
import type { ShopPackage } from '@/types/shop-package';

export async function getShopPackages(): Promise<ShopPackage[]> {
  const locale = await getLocale();

  const response = await apiServer('/shop/packages', {
    headers: {
      'Accept-Language': locale,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch shop packages: ${response.status}`,
    );
  }

  return response.json() as Promise<ShopPackage[]>;
}

export async function getShopPackage(id: string): Promise<ShopPackage> {
  const locale = await getLocale();

  const response = await apiServer(`/shop/packages/${id}`, {
    headers: {
      'Accept-Language': locale,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch shop package: ${response.status}`);
  }

  return response.json() as Promise<ShopPackage>;
}
