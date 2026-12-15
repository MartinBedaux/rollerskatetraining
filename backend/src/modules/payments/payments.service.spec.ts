import { jest } from '@jest/globals';
import { ConflictException, NotFoundException } from '@nestjs/common';
import type { CreditsService } from '../credits/credits.service.js';
import type { ShopService } from '../shop/shop.service.js';
import { CreditPurchaseStatus } from '../credits/enums/credit-purchase-status.enum.js';
import type { CreditPurchaseEntity } from '../credits/entities/credit-purchase.entity.js';
import type { ShopPackageEntity } from '../shop/entities/shop-package.entity.js';

jest.unstable_mockModule('#app/config/app.config.js', () => ({
  PAYMENT_PROVIDER: 'stripe',
  FRONTEND_URL: 'https://frontend.example',
}));

const { PaymentsService } = await import('./payments.service.js');

describe('PaymentsService', () => {
  const shopPackage = {
    id: 7,
    credits: 10,
    priceInCents: 1500,
  } as ShopPackageEntity;

  const purchase = {
    id: 42,
    userId: 5,
    shopPackageId: 7,
    amount: 10,
    amountInCents: 1500,
    status: CreditPurchaseStatus.PENDING,
    paymentProvider: 'stripe',
    paymentProviderId: null,
    checkoutUrl: null,
    paymentAttemptedAt: null,
  } as CreditPurchaseEntity;

  const creditsServiceMock = {
    createPendingPurchase: jest.fn<() => Promise<CreditPurchaseEntity>>(),
    setPaymentProviderId: jest.fn<() => Promise<CreditPurchaseEntity>>(),
    findPurchaseByPaymentProviderId:
      jest.fn<() => Promise<CreditPurchaseEntity | null>>(),
    completePurchase: jest.fn<() => Promise<CreditPurchaseEntity>>(),
    failPurchase: jest.fn<() => Promise<CreditPurchaseEntity>>(),
    failPendingPurchase: jest.fn<() => Promise<CreditPurchaseEntity>>(),
    findPurchaseForUser: jest.fn<() => Promise<CreditPurchaseEntity | null>>(),
    registerStripePaymentAttempt:
      jest.fn<() => Promise<CreditPurchaseEntity>>(),
    attachStripeCheckout: jest.fn<() => Promise<CreditPurchaseEntity>>(),
    findPendingPurchaseForUser:
      jest.fn<() => Promise<CreditPurchaseEntity | null>>(),
  };

  const shopServiceMock = {
    getAvailablePackage: jest.fn<() => Promise<ShopPackageEntity | null>>(),
  };

  const paymentProviderMock = {
    createPayment:
      jest.fn<() => Promise<{ paymentId: string; checkoutUrl: string }>>(),
    getPayment: jest.fn<
      () => Promise<{
        paymentId: string;
        status:
          | 'open'
          | 'pending'
          | 'authorized'
          | 'paid'
          | 'no_payment_required'
          | 'canceled'
          | 'expired'
          | 'failed';
        amountInCents: number;
        currency: string;
      }>
    >(),
  };

  let paymentsService: InstanceType<typeof PaymentsService>;

  beforeEach(() => {
    jest.clearAllMocks();

    purchase.amountInCents = 1500;
    purchase.paymentProviderId = null;
    purchase.checkoutUrl = null;
    purchase.paymentAttemptedAt = null;

    shopServiceMock.getAvailablePackage.mockResolvedValue(shopPackage);

    creditsServiceMock.createPendingPurchase.mockResolvedValue(purchase);
    creditsServiceMock.setPaymentProviderId.mockResolvedValue(purchase);
    creditsServiceMock.findPurchaseByPaymentProviderId.mockResolvedValue(
      purchase,
    );
    creditsServiceMock.completePurchase.mockResolvedValue(purchase);
    creditsServiceMock.failPurchase.mockResolvedValue(purchase);
    creditsServiceMock.failPendingPurchase.mockResolvedValue(purchase);
    creditsServiceMock.findPurchaseForUser.mockResolvedValue(purchase);
    creditsServiceMock.registerStripePaymentAttempt.mockResolvedValue(purchase);
    creditsServiceMock.attachStripeCheckout.mockResolvedValue(purchase);
    creditsServiceMock.findPendingPurchaseForUser.mockResolvedValue(purchase);

    paymentProviderMock.createPayment.mockResolvedValue({
      paymentId: 'payment-123',
      checkoutUrl: 'https://checkout.example/payment-123',
    });

    paymentProviderMock.getPayment.mockResolvedValue({
      paymentId: 'payment-123',
      status: 'paid',
      amountInCents: 1500,
      currency: 'EUR',
    });

    paymentsService = new PaymentsService(
      creditsServiceMock as unknown as CreditsService,
      shopServiceMock as unknown as ShopService,
      paymentProviderMock,
    );
  });

  describe('createPayment', () => {
    it('should create a pending purchase and return the checkout URL', async () => {
      const result = await paymentsService.createPayment(5, 7);

      expect(result).toEqual({
        purchaseId: 42,
        checkoutUrl: 'https://checkout.example/payment-123',
      });

      expect(creditsServiceMock.createPendingPurchase).toHaveBeenCalledWith(
        5,
        7,
        10,
        1500,
        'stripe',
      );

      expect(paymentProviderMock.createPayment).toHaveBeenCalledWith(
        expect.objectContaining({
          purchaseId: 42,
          amountInCents: 1500,
        }),
      );

      expect(
        creditsServiceMock.registerStripePaymentAttempt,
      ).toHaveBeenCalledWith(42);

      expect(creditsServiceMock.attachStripeCheckout).toHaveBeenCalledWith(
        42,
        'payment-123',
        'https://checkout.example/payment-123',
      );
    });

    it('should not create a purchase when the package is unavailable', async () => {
      shopServiceMock.getAvailablePackage.mockResolvedValue(null);

      await expect(paymentsService.createPayment(5, 7)).rejects.toBeInstanceOf(
        NotFoundException,
      );

      expect(creditsServiceMock.createPendingPurchase).not.toHaveBeenCalled();
    });

    it('should keep the pending purchase when Stripe payment creation fails', async () => {
      paymentProviderMock.createPayment.mockRejectedValue(
        new Error('Provider unavailable'),
      );

      await expect(paymentsService.createPayment(5, 7)).rejects.toThrow(
        'Provider unavailable',
      );

      expect(creditsServiceMock.failPendingPurchase).not.toHaveBeenCalled();
    });
  });

  describe('retryPayment', () => {
    it('should return the existing checkout URL without creating a new payment', async () => {
      purchase.paymentProviderId = 'payment-123';
      purchase.checkoutUrl = 'https://checkout.example/payment-123';

      const result = await paymentsService.retryPayment(5, 42);

      expect(result).toEqual({
        purchaseId: 42,
        checkoutUrl: 'https://checkout.example/payment-123',
      });

      expect(paymentProviderMock.createPayment).not.toHaveBeenCalled();
    });

    it('should create a payment using the existing purchase ID', async () => {
      const result = await paymentsService.retryPayment(5, 42);

      expect(result).toEqual({
        purchaseId: 42,
        checkoutUrl: 'https://checkout.example/payment-123',
      });

      expect(
        creditsServiceMock.findPendingPurchaseForUser,
      ).toHaveBeenCalledWith(42, 5);

      expect(paymentProviderMock.createPayment).toHaveBeenCalledWith(
        expect.objectContaining({
          purchaseId: 42,
          amountInCents: 1500,
          idempotencyKey: 'rst-purchase-42',
        }),
      );

      expect(creditsServiceMock.attachStripeCheckout).toHaveBeenCalledWith(
        42,
        'payment-123',
        'https://checkout.example/payment-123',
      );
    });

    it('should reject a purchase that does not belong to the user', async () => {
      creditsServiceMock.findPendingPurchaseForUser.mockResolvedValue(null);

      await expect(paymentsService.retryPayment(5, 42)).rejects.toBeInstanceOf(
        NotFoundException,
      );

      expect(paymentProviderMock.createPayment).not.toHaveBeenCalled();
    });

    it('should reject a purchase with an existing payment ID but no checkout URL', async () => {
      purchase.paymentProviderId = 'payment-123';
      purchase.checkoutUrl = null;

      await expect(paymentsService.retryPayment(5, 42)).rejects.toBeInstanceOf(
        ConflictException,
      );

      expect(paymentProviderMock.createPayment).not.toHaveBeenCalled();
    });

    it('should reject a purchase after the idempotency window expires', async () => {
      purchase.paymentAttemptedAt = new Date(Date.now() - 24 * 60 * 60 * 1000);

      await expect(paymentsService.retryPayment(5, 42)).rejects.toBeInstanceOf(
        ConflictException,
      );

      expect(paymentProviderMock.createPayment).not.toHaveBeenCalled();
    });
  });

  describe('handleWebhook', () => {
    it('should complete a paid purchase', async () => {
      await paymentsService.handleWebhook('payment-123');

      expect(creditsServiceMock.completePurchase).toHaveBeenCalledWith(
        42,
        'payment-123',
      );
      expect(creditsServiceMock.failPurchase).not.toHaveBeenCalled();
    });

    it('should complete a zero-value purchase when no payment is required', async () => {
      purchase.amountInCents = 0;

      paymentProviderMock.getPayment.mockResolvedValue({
        paymentId: 'payment-123',
        status: 'no_payment_required',
        amountInCents: 0,
        currency: 'EUR',
      });

      await paymentsService.handleWebhook('payment-123');

      expect(creditsServiceMock.completePurchase).toHaveBeenCalledWith(
        42,
        'payment-123',
      );
    });

    it('should reject no-payment-required for a non-zero purchase', async () => {
      purchase.amountInCents = 1500;

      paymentProviderMock.getPayment.mockResolvedValue({
        paymentId: 'payment-123',
        status: 'no_payment_required',
        amountInCents: 1500,
        currency: 'EUR',
      });

      await expect(
        paymentsService.handleWebhook('payment-123'),
      ).rejects.toThrow(
        'Payment marked as no payment required for a non-zero purchase',
      );

      expect(creditsServiceMock.completePurchase).not.toHaveBeenCalled();
    });

    it('should reject a payment amount mismatch', async () => {
      paymentProviderMock.getPayment.mockResolvedValue({
        paymentId: 'payment-123',
        status: 'paid',
        amountInCents: 1000,
        currency: 'EUR',
      });

      await expect(
        paymentsService.handleWebhook('payment-123'),
      ).rejects.toThrow('Payment amount does not match purchase');

      expect(creditsServiceMock.completePurchase).not.toHaveBeenCalled();
    });

    it('should reject a currency mismatch', async () => {
      paymentProviderMock.getPayment.mockResolvedValue({
        paymentId: 'payment-123',
        status: 'paid',
        amountInCents: 1500,
        currency: 'USD',
      });

      await expect(
        paymentsService.handleWebhook('payment-123'),
      ).rejects.toThrow('Payment currency does not match');

      expect(creditsServiceMock.completePurchase).not.toHaveBeenCalled();
    });

    it('should mark an expired payment as failed', async () => {
      paymentProviderMock.getPayment.mockResolvedValue({
        paymentId: 'payment-123',
        status: 'expired',
        amountInCents: 1500,
        currency: 'EUR',
      });

      await paymentsService.handleWebhook('payment-123');

      expect(creditsServiceMock.failPurchase).toHaveBeenCalledWith(
        42,
        'payment-123',
      );
    });

    it('should reject an unknown purchase', async () => {
      creditsServiceMock.findPurchaseByPaymentProviderId.mockResolvedValue(
        null,
      );

      await expect(
        paymentsService.handleWebhook('unknown-payment'),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(paymentProviderMock.getPayment).not.toHaveBeenCalled();
    });

    it('should reject a mismatched expected purchase ID', async () => {
      await expect(
        paymentsService.handleWebhook('payment-123', 999),
      ).rejects.toThrow('Purchase ID does not match Stripe metadata');

      expect(paymentProviderMock.getPayment).not.toHaveBeenCalled();
    });
  });
});
