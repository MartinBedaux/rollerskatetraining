import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { AuthGuard } from '#app/guards/auth.guard.js';
import { User } from '#app/modules/user/decorators/user.decorator.js';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @UseGuards(AuthGuard)
  async createPayment(
    @User('id') userId: number,
    @Body() dto: CreatePaymentDto,
  ) {
    return this.paymentsService.createPayment(userId, dto.shopPackageId);
  }

  @Post('webhook')
  async handleWebhook(@Body() body: { id?: string }) {
    if (!body.id) {
      return;
    }

    await this.paymentsService.handleWebhook(body.id);
  }

  @Get('purchases/:purchaseId')
  @UseGuards(AuthGuard)
  async getPurchaseStatus(
    @User('id') userId: number,
    @Param('purchaseId', ParseIntPipe) purchaseId: number,
  ) {
    return this.paymentsService.getPurchaseStatus(userId, purchaseId);
  }

  @Post('purchases/:purchaseId/retry')
  @UseGuards(AuthGuard)
  async retryPayment(
    @User('id') userId: number,
    @Param('purchaseId', ParseIntPipe) purchaseId: number,
  ) {
    return this.paymentsService.retryPayment(userId, purchaseId);
  }
}
