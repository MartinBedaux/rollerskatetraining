import { Module } from '@nestjs/common';
import { ShopController } from './shop.controller.js';
import { ShopService } from './shop.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopPackageEntity } from './entities/shop-package.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([ShopPackageEntity])],
  controllers: [ShopController],
  providers: [ShopService],
  exports: [ShopService],
})
export class ShopModule {}
