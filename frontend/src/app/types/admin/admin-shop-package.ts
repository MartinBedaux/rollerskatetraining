import type { ShopPackage, ShopPackageTranslations } from '@/types/shop-package';

export interface ShopPackageTranslation {
  title: string;
  description: string | null;
}

export interface AdminShopPackage extends ShopPackage {
  translations: ShopPackageTranslations;
}