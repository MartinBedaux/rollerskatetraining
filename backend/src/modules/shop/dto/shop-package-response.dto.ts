import type { ShopPackageEligibilityType } from '../enums/shop-package-eligibility-type.enum.js';

export class ShopPackageResponseDto {
  id!: number;
  title!: string;
  description!: string | null;
  credits!: number;
  priceInCents!: number;
  eligibilityType!: ShopPackageEligibilityType;
  isActive!: boolean;
  startsAt!: Date | null;
  endsAt!: Date | null;
}
