import type { ShopPackage, ShopPackageTranslations } from '../shop-package';

export interface ShopPackageTranslation {
  title: string;
  description: string | null;
}

export interface AdminShopPackage extends ShopPackage {
  translations: ShopPackageTranslations;
}

export type ReorderAdminShopPackagesInput = {
  ids: number[];
};