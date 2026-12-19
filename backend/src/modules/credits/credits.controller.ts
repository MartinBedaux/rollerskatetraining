import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CreditsService } from './credits.service.js';
import { User } from '#app/modules/user/decorators/user.decorator.js';
import { AuthGuard } from '#app/guards/auth.guard.js';
import { Roles } from '#app/decorators/roles.decorator.js';
import { Role } from '#app/enums/role.enum.js';
import { RoleGuard } from '#app/guards/role.guard.js';
import { AdjustCreditsDto } from './dto/adjust-credits.dto.js';

@Controller('credits')
@UseGuards(AuthGuard)
export class CreditsController {
  constructor(private readonly creditsService: CreditsService) {}

  @Get('balance')
  async getBalance(@User('id') currentUserId: number): Promise<number> {
    return this.creditsService.getBalance(currentUserId);
  }

  @Post('adjust')
  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  async adjust(@Body() dto: AdjustCreditsDto) {
    return this.creditsService.adjust(dto.userId, dto.amount);
  }
}
