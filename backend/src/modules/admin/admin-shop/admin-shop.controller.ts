import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '#app/guards/auth.guard.js';
import { RoleGuard } from '#app/guards/role.guard.js';
import { Roles } from '#app/decorators/roles.decorator.js';
import { Role } from '#app/enums/role.enum.js';
import { AdminShopService } from './admin-shop.service.js';
import { CreateShopPackageDto } from './dto/create-shop-package.dto.js';
import { UpdateShopPackageDto } from './dto/update-shop-package.dto.js';
import type { ActionResponse } from '#app/common/types/action-response.interface.js';
import { SetShopPackageActiveDto } from './dto/set-shop-package-active.dto.js';
import { AdminShopPackageResponseDto } from './dto/admin-shop-package-response.dto.js';
import { ReorderShopPackagesDto } from './dto/reorder-shop-packages.dto.js';

@Controller('admin/shop-packages')
@Roles(Role.ADMIN)
@UseGuards(AuthGuard, RoleGuard)
export class AdminShopController {
  constructor(private readonly adminShopService: AdminShopService) {}

  @Get()
  async getPackages(): Promise<AdminShopPackageResponseDto[]> {
    return this.adminShopService.getPackages();
  }

  @Get(':id')
  async getPackageById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<AdminShopPackageResponseDto> {
    return this.adminShopService.getPackage(id);
  }

  @Post()
  async createPackage(
    @Body() createShopPackageDto: CreateShopPackageDto,
  ): Promise<AdminShopPackageResponseDto> {
    return this.adminShopService.createPackage(createShopPackageDto);
  }

  @Patch('order')
  reorderPackages(
    @Body() reorderShopPackagesDto: ReorderShopPackagesDto,
  ): Promise<ActionResponse> {
    return this.adminShopService.reorderPackages(reorderShopPackagesDto.ids);
  }

  @Patch(':id')
  async updatePackage(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateShopPackageDto: UpdateShopPackageDto,
  ): Promise<ActionResponse> {
    return this.adminShopService.updatePackage(id, updateShopPackageDto);
  }

  @Patch(':id/active')
  setPackageActive(
    @Param('id', ParseIntPipe) id: number,
    @Body() setShopPackageActiveDto: SetShopPackageActiveDto,
  ): Promise<ActionResponse> {
    return this.adminShopService.setPackageActive(
      id,
      setShopPackageActiveDto.isActive,
    );
  }
}
