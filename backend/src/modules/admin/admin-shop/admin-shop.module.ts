import { Module } from '@nestjs/common';
import { AdminShopController } from './admin-shop.controller.js';
import { AdminShopService } from './admin-shop.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopPackageEntity } from '#app/modules/shop/entities/shop-package.entity.js';
import { ShopPackageTranslationEntity } from '#app/modules/shop/entities/shop-package-translation.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ShopPackageEntity, ShopPackageTranslationEntity]),
  ],
  controllers: [AdminShopController],
  providers: [AdminShopService],
})
export class AdminShopModule {}
