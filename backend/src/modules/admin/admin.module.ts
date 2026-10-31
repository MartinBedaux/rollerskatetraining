import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';
import { AdminShopModule } from './admin-shop/admin-shop.module.js';

@Module({
  imports: [AdminShopModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
