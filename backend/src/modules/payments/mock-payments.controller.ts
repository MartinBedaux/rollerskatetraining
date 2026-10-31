import {
  BadRequestException,
  Controller,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '#app/guards/auth/auth.guard.js';
import { User } from '#app/modules/user/decorators/user.decorator.js';

import { CreditsService } from '../credits/credits.service.js';
import { PaymentsService } from './payments.service.js';
import { MockPaymentProvider } from './providers/mock/mock-payment.provider.js';
import { CreditPurchaseStatus } from '../credits/enums/credit-purchase-status.enum.js';

@Controller('payments/mock')
@UseGuards(AuthGuard)
export class MockPaymentsController {
  constructor(
    private readonly configService: ConfigService,
    private readonly creditsService: CreditsService,
    private readonly paymentsService: PaymentsService,
    private readonly mockProvider: MockPaymentProvider,
  ) {}

  @Post(':purchaseId/:result')
  async simulatePayment(
    @User('id') userId: number,
    @Param('purchaseId', ParseIntPipe) purchaseId: number,
    @Param('result') result: string,
  ) {
    if (
      this.configService.get<string>('NODE_ENV') === 'production' ||
      this.configService.get<string>('PAYMENT_PROVIDER') !== 'mock'
    ) {
      throw new NotFoundException();
    }

    if (result !== 'success' && result !== 'fail') {
      throw new BadRequestException('Invalid payment result');
    }

    const purchase = await this.creditsService.findPurchaseForUser(
      purchaseId,
      userId,
    );

    if (
      !purchase ||
      purchase.paymentProvider !== 'mock' ||
      !purchase.paymentProviderId
    ) {
      throw new NotFoundException('Purchase not found');
    }

    if (purchase.status !== CreditPurchaseStatus.PENDING) {
      throw new BadRequestException('Purchase has already been processed');
    }

    this.mockProvider.setPaymentProviderStatus(
      purchase.paymentProviderId,
      result === 'success' ? 'paid' : 'failed',
    );

    await this.paymentsService.handleWebhook(purchase.paymentProviderId);

    return {
      success: true,
      purchaseId: purchase.id,
      result,
    };
  }
}
