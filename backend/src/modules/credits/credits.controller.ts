import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CreditsService } from './credits.service.js';
import { CreditPurchaseDto } from './dto/credit-purchase.dto.js';
import { CreditPurchaseEntity } from './entities/credit-purchase.entity.js';
import { User } from '#app/modules/user/decorators/user.decorator.js';
import { AuthGuard } from '#app/guards/auth/auth.guard.js';
import { Roles } from '#app/decorators/roles.decorator.js';
import { Role } from '#app/enums/role.enum.js';
import { RoleGuard } from '#app/guards/role/role.guard.js';

@Controller('credits')
@UseGuards(AuthGuard)
export class CreditsController {
  constructor(private readonly creditsService: CreditsService) {}

  @Get('balance')
  async getBalance(@User('id') currentUserId: number): Promise<number> {
    return this.creditsService.getBalance(currentUserId);
  }

  @Post('purchase')
  async purchase(
    @User('id') currentUserId: number,
    @Body('purchase') purchaseDto: CreditPurchaseDto,
  ): Promise<CreditPurchaseEntity> {
    return this.creditsService.purchase(currentUserId, purchaseDto);
  }

  async refundPurchase(purchaseId: number): Promise<CreditPurchaseEntity> {
    return this.creditsService.refundPurchase(purchaseId);
  }

  @Post('adjust')
  @Roles(Role.ADMIN)
  @UseGuards(RoleGuard)
  async adjust(@Body('userId') userId: number, @Body('amount') amount: number) {
    return this.creditsService.adjust(userId, amount);
  }
}
