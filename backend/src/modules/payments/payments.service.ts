import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreditsService } from '../credits/credits.service.js';
import { ShopService } from '../shop/shop.service.js';
import type { PaymentProvider } from './interfaces/payment-provider.interface.js';
import { PAYMENT_PROVIDER_TOKEN } from './constants/payment-provider.token.js';
import { FRONTEND_URL, PAYMENT_PROVIDER } from '#app/config/app.config.js';

const STRIPE_IDEMPOTENCY_WINDOW_MS = 23 * 60 * 60 * 1000;

@Injectable()
export class PaymentsService {
  constructor(
    private readonly creditsService: CreditsService,
    private readonly shopService: ShopService,
    @Inject(PAYMENT_PROVIDER_TOKEN)
    private readonly paymentProvider: PaymentProvider,
  ) {}

  async createPayment(userId: number, shopPackageId: number) {
    const shopPackage =
      await this.shopService.getAvailablePackage(shopPackageId);

    if (!shopPackage) {
      throw new NotFoundException('Shop package not found or unavailable');
    }

    const purchase = await this.creditsService.createPendingPurchase(
      userId,
      shopPackage.id,
      shopPackage.credits,
      shopPackage.priceInCents,
      PAYMENT_PROVIDER,
    );

    const paymentParams = {
      purchaseId: purchase.id,
      amountInCents: purchase.amountInCents,
      description: `Credits package ${shopPackage.id} - ${shopPackage.credits} credits`,
      redirectUrl: `${FRONTEND_URL}/shop/payment/return?purchaseId=${purchase.id}`,
      cancelUrl: `${FRONTEND_URL}/shop/payment/cancel?purchaseId=${purchase.id}`,
      idempotencyKey: `rst-purchase-${purchase.id}`,
    };

    if (PAYMENT_PROVIDER === 'stripe') {
      await this.creditsService.registerStripePaymentAttempt(purchase.id);

      const payment = await this.paymentProvider.createPayment(paymentParams);

      await this.creditsService.attachStripeCheckout(
        purchase.id,
        payment.paymentId,
        payment.checkoutUrl,
      );

      return {
        purchaseId: purchase.id,
        checkoutUrl: payment.checkoutUrl,
      };
    }

    try {
      const payment = await this.paymentProvider.createPayment(paymentParams);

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
    let purchase =
      await this.creditsService.findPurchaseByPaymentProviderId(paymentId);

    const needsPaymentIdAttachment = !purchase;

    if (!purchase && expectedPurchaseId !== undefined) {
      purchase =
        await this.creditsService.findPendingStripePurchase(expectedPurchaseId);
    }

    if (!purchase) {
      throw new NotFoundException('Purchase not found');
    }

    if (
      expectedPurchaseId !== undefined &&
      purchase.id !== expectedPurchaseId
    ) {
      throw new BadRequestException(
        'Purchase ID does not match Stripe metadata',
      );
    }

    const payment = await this.paymentProvider.getPayment(paymentId);

    if (payment.amountInCents !== purchase.amountInCents) {
      throw new BadRequestException('Payment amount does not match purchase');
    }

    if (payment.currency !== 'EUR') {
      throw new BadRequestException('Payment currency does not match');
    }

    if (needsPaymentIdAttachment) {
      await this.creditsService.attachPaymentProviderId(purchase.id, paymentId);
    }

    if (payment.status === 'paid') {
      await this.creditsService.completePurchase(purchase.id, paymentId);
      return;
    }

    if (payment.status === 'no_payment_required') {
      if (purchase.amountInCents !== 0) {
        throw new BadRequestException(
          'Payment marked as no payment required for a non-zero purchase',
        );
      }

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
    let purchase =
      await this.creditsService.findPurchaseByPaymentProviderId(paymentId);

    const needsPaymentIdAttachment = !purchase;

    if (!purchase) {
      purchase =
        await this.creditsService.findPendingStripePurchase(expectedPurchaseId);
    }

    if (!purchase) {
      throw new NotFoundException('Purchase not found');
    }

    if (purchase.id !== expectedPurchaseId) {
      throw new BadRequestException(
        'Purchase ID does not match Stripe metadata',
      );
    }

    if (amountInCents !== purchase.amountInCents) {
      throw new BadRequestException('Payment amount does not match purchase');
    }

    if (currency !== 'EUR') {
      throw new BadRequestException('Payment currency does not match');
    }

    if (needsPaymentIdAttachment) {
      await this.creditsService.attachPaymentProviderId(purchase.id, paymentId);
    }

    await this.creditsService.failPurchase(purchase.id, paymentId);
  }

  async retryPayment(userId: number, purchaseId: number) {
    const purchase = await this.creditsService.findPendingPurchaseForUser(
      purchaseId,
      userId,
    );

    if (!purchase || purchase.paymentProvider !== 'stripe') {
      throw new NotFoundException('Pending Stripe purchase not found');
    }

    if (purchase.paymentProviderId && purchase.checkoutUrl) {
      return {
        purchaseId: purchase.id,
        checkoutUrl: purchase.checkoutUrl,
      };
    }

    if (purchase.paymentProviderId) {
      throw new ConflictException(
        'Payment session exists but checkout URL is unavailable',
      );
    }

    if (PAYMENT_PROVIDER !== 'stripe') {
      throw new ConflictException(
        'Stripe is not the configured payment provider',
      );
    }

    if (purchase.shopPackageId === null) {
      throw new ConflictException(
        'Purchase is missing its shop package and cannot be retried',
      );
    }

    if (purchase.paymentAttemptedAt) {
      const elapsed = Date.now() - purchase.paymentAttemptedAt.getTime();

      if (elapsed >= STRIPE_IDEMPOTENCY_WINDOW_MS) {
        throw new ConflictException(
          'Payment retry window has expired. Manual reconciliation is required.',
        );
      }
    }

    if (!purchase.paymentAttemptedAt) {
      await this.creditsService.registerStripePaymentAttempt(purchase.id);
    }

    const payment = await this.paymentProvider.createPayment({
      purchaseId: purchase.id,
      amountInCents: purchase.amountInCents,
      description: `Credits package ${purchase.shopPackageId} - ${purchase.amount} credits`,
      redirectUrl: `${FRONTEND_URL}/shop/payment/return?purchaseId=${purchase.id}`,
      cancelUrl: `${FRONTEND_URL}/shop/payment/cancel?purchaseId=${purchase.id}`,
      idempotencyKey: `rst-purchase-${purchase.id}`,
    });

    await this.creditsService.attachStripeCheckout(
      purchase.id,
      payment.paymentId,
      payment.checkoutUrl,
    );

    return {
      purchaseId: purchase.id,
      checkoutUrl: payment.checkoutUrl,
    };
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
