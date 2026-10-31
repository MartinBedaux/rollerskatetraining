import { DEFAULT_LOCALE, type Locale } from '#app/i18n/config.js';
import { ShopPackageEntity } from '../entities/shop-package.entity.js';
import { ShopPackageResponseDto } from '../dto/shop-package-response.dto.js';

export function mapToShopPackageResponseDto(
  shopPackage: ShopPackageEntity,
  locale: Locale = DEFAULT_LOCALE,
): ShopPackageResponseDto {
  const translation =
    shopPackage.translations?.find((item) => item.locale === locale) ??
    shopPackage.translations?.find((item) => item.locale === DEFAULT_LOCALE);

  if (!translation) {
    throw new Error(
      `No default translation found for shop package ${shopPackage.id}`,
    );
  }

  return {
    id: shopPackage.id,
    title: translation.title,
    description: translation.description,
    credits: shopPackage.credits,
    priceInCents: shopPackage.priceInCents,
    eligibilityType: shopPackage.eligibilityType,
    isActive: shopPackage.isActive,
    startsAt: shopPackage.startsAt,
    endsAt: shopPackage.endsAt,
  };
}
