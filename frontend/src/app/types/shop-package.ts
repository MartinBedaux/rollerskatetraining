import type { Locale } from '@i18n/i18n.config';

export enum ShopPackageEligibilityType {
  REGULAR = 'regular',
  REDUCED = 'reduced',
  STUDENT = 'student',
  LOW_INCOME = 'low_income',
  STADSPAS = 'stadspas',
}

export interface ShopPackageTranslation {
  title: string;
  description: string | null;
}

export type ShopPackageTranslations = Partial<
  Record<Locale, ShopPackageTranslation>
>;

export interface ShopPackage {
  id: number;
  title: string;
  description: string | null;
  credits: number;
  priceInCents: number;
  eligibilityType: ShopPackageEligibilityType;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
}