import type { ShopPackageEntity } from '#app/modules/shop/entities/shop-package.entity.js';
import type { AdminShopPackageResponseDto } from '../dto/admin-shop-package-response.dto.js';

export function mapToAdminShopPackageResponseDto(
  shopPackage: ShopPackageEntity,
): AdminShopPackageResponseDto {
  return {
    id: shopPackage.id,
    translations: Object.fromEntries(
      (shopPackage.translations ?? []).map((translation) => [
        translation.locale,
        {
          title: translation.title,
          description: translation.description,
        },
      ]),
    ),
    credits: shopPackage.credits,
    priceInCents: shopPackage.priceInCents,
    eligibilityType: shopPackage.eligibilityType,
    isActive: shopPackage.isActive,
    startsAt: shopPackage.startsAt,
    endsAt: shopPackage.endsAt,
  };
}
