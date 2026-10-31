import {
  Controller,
  Get,
  Headers,
  NotFoundException,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { ShopService } from './shop.service.js';
import { ShopPackageResponseDto } from './dto/shop-package-response.dto.js';
import { mapToShopPackageResponseDto } from './mappers/shop-package.mapper.js';
import { resolveLocale } from '#app/common/utils/resolve-locale.js';

@Controller('shop')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Get('packages')
  async getAvailablePackages(
    @Headers('accept-language') acceptLanguage?: string,
  ): Promise<ShopPackageResponseDto[]> {
    const locale = resolveLocale(acceptLanguage);
    const packages = await this.shopService.getAvailablePackages();

    return packages.map((shopPackage) =>
      mapToShopPackageResponseDto(shopPackage, locale),
    );
  }

  @Get('packages/:id')
  async getAvailablePackage(
    @Param('id', ParseIntPipe) id: number,
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    const locale = resolveLocale(acceptLanguage);
    const shopPackage = await this.shopService.getAvailablePackage(id);

    if (!shopPackage) {
      throw new NotFoundException(`Shop package ${id} not found`);
    }

    return mapToShopPackageResponseDto(shopPackage, locale);
  }
}
