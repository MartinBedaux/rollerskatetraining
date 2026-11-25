import type { ShopPackageEligibilityType } from '#app/modules/shop/enums/shop-package-eligibility-type.enum.js';

export interface ShopPackageTranslationResponseDto {
  title: string;
  description: string | null;
}

export class AdminShopPackageResponseDto {
  id!: number;
  translations!: Record<string, ShopPackageTranslationResponseDto>;
  credits!: number;
  priceInCents!: number;
  eligibilityType!: ShopPackageEligibilityType;
  isActive!: boolean;
  startsAt!: Date | null;
  endsAt!: Date | null;
}
