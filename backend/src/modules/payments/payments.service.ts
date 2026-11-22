import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreditsService } from '../credits/credits.service.js';
import { ShopService } from '../shop/shop.service.js';
import type { PaymentProvider } from './interfaces/payment-provider.interface.js';
import { PAYMENT_PROVIDER } from './constants/payment-provider.token.js';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly creditsService: CreditsService,
    private readonly shopService: ShopService,
    private readonly configService: ConfigService,
    @Inject(PAYMENT_PROVIDER)
    private readonly paymentProvider: PaymentProvider,
  ) {}

  async createPayment(userId: number, shopPackageId: number) {
    const shopPackage =
      await this.shopService.getAvailablePackage(shopPackageId);

    if (!shopPackage) {
      throw new NotFoundException('Shop package not found or unavailable');
    }

    const provider = this.configService.getOrThrow<string>('PAYMENT_PROVIDER');

    const purchase = await this.creditsService.createPendingPurchase(
      userId,
      shopPackage.id,
      shopPackage.credits,
      shopPackage.priceInCents,
      provider,
    );

    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    const backendUrl = this.configService.getOrThrow<string>('BACKEND_URL');

    try {
      const payment = await this.paymentProvider.createPayment({
        purchaseId: purchase.id,
        amountInCents: purchase.amountInCents,
        description: `Credits package ${shopPackage.id} - ${shopPackage.credits} credits`,
        redirectUrl: `${frontendUrl}/shop/payment/return?purchaseId=${purchase.id}`,
        cancelUrl: `${frontendUrl}/shop/payment/cancel?purchaseId=${purchase.id}`,
        webhookUrl:
          provider === 'stripe'
            ? `${backendUrl}/payments/stripe/webhook`
            : `${backendUrl}/payments/webhook`,
        idempotencyKey: `rst-purchase-${purchase.id}`,
      });

      await this.creditsService.setPaymentProviderId(
        purchase.id,
        payment.paymentId,
      );

      return {
        purchaseId: purchase.id,
        checkoutUrl: payment.checkoutUrl,
      };
    } catch (error) {
      await this.creditsService.failPendingPurchase(purchase.id);
      throw error;
    }
  }

  async handleWebhook(
    paymentId: string,
    expectedPurchaseId?: number,
  ): Promise<void> {
    const purchase =
      await this.creditsService.findPurchaseByPaymentProviderId(paymentId);

    if (!purchase) {
      throw new NotFoundException('Purchase not found');
    }

    if (
      expectedPurchaseId !== undefined &&
      purchase.id !== expectedPurchaseId
    ) {
      throw new Error('Purchase ID does not match Stripe metadata');
    }

    const payment = await this.paymentProvider.getPayment(paymentId);

    if (payment.amountInCents !== purchase.amountInCents) {
      throw new Error('Payment amount does not match purchase');
    }

    if (payment.currency !== 'EUR') {
      throw new Error('Payment currency does not match');
    }

    if (payment.status === 'paid') {
      await this.creditsService.completePurchase(purchase.id, paymentId);
      return;
    }

    if (
      payment.status === 'canceled' ||
      payment.status === 'expired' ||
      payment.status === 'failed'
    ) {
      await this.creditsService.failPurchase(purchase.id, paymentId);
    }
  }

  async handleFailedWebhook(
    paymentId: string,
    expectedPurchaseId: number,
    amountInCents: number,
    currency: string,
  ): Promise<void> {
    const purchase =
      await this.creditsService.findPurchaseByPaymentProviderId(paymentId);

    if (!purchase) {
      throw new NotFoundException('Purchase not found');
    }

    if (purchase.id !== expectedPurchaseId) {
      throw new Error('Purchase ID does not match Stripe metadata');
    }

    if (amountInCents !== purchase.amountInCents) {
      throw new Error('Payment amount does not match purchase');
    }

    if (currency !== 'EUR') {
      throw new Error('Payment currency does not match');
    }

    await this.creditsService.failPurchase(purchase.id, paymentId);
  }

  async getPurchaseStatus(userId: number, purchaseId: number) {
    const purchase = await this.creditsService.findPurchaseForUser(
      purchaseId,
      userId,
    );

    if (!purchase) {
      throw new NotFoundException('Purchase not found');
    }

    return {
      purchaseId: purchase.id,
      status: purchase.status,
      credits: purchase.amount,
      amountInCents: purchase.amountInCents,
      createdAt: purchase.createdAt,
    };
  }
}
