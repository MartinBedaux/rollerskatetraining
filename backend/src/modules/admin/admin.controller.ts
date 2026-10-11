import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service.js';
import { AuthGuard } from '#app/guards/auth/auth.guard.js';
import { RoleGuard } from '#app/guards/role/role.guard.js';
import { Roles } from '#app/decorators/roles.decorator.js';
import { Role } from '#app/enums/role.enum.js';

@Controller('admin')
@Roles(Role.ADMIN)
@UseGuards(AuthGuard, RoleGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get()
  getHello(): string {
    return this.adminService.getHello();
  }
}
