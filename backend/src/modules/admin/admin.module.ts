import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';
import { AdminShopModule } from './admin-shop/admin-shop.module.js';
import { AdminRegistrationSourceModule } from './admin-registration-source/admin-registration-source.module.js';

@Module({
  imports: [AdminShopModule, AdminRegistrationSourceModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
