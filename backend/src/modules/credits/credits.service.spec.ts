import { jest } from '@jest/globals';
import { BadRequestException } from '@nestjs/common';
import type { DataSource, Repository } from 'typeorm';
import { CreditsService } from './credits.service.js';
import { CreditPurchaseEntity } from './entities/credit-purchase.entity.js';
import type { CreditBalanceEntity } from './entities/credit-balance.entity.js';
import type { CreditTransactionEntity } from './entities/credit-transaction.entity.js';
import { CreditPurchaseStatus } from './enums/credit-purchase-status.enum.js';

describe('CreditsService', () => {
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

  type UpdateValues = {
    paymentAttemptedAt?: () => string;
    paymentProviderId?: string;
    checkoutUrl?: string;
  };

  type QueryBuilderMock = {
    update: jest.Mock<() => QueryBuilderMock>;
    set: jest.Mock<(values: UpdateValues) => QueryBuilderMock>;
    where: jest.Mock<
      (
        condition: string,
        parameters?: Record<string, unknown>,
      ) => QueryBuilderMock
    >;
    andWhere: jest.Mock<
      (
        condition: string,
        parameters?: Record<string, unknown>,
      ) => QueryBuilderMock
    >;
    execute: jest.Mock<() => Promise<{ affected: number }>>;
  };

  const queryBuilderMock: QueryBuilderMock = {
    update: jest.fn<() => QueryBuilderMock>(),
    set: jest.fn<(values: UpdateValues) => QueryBuilderMock>(),
    where:
      jest.fn<
        (
          condition: string,
          parameters?: Record<string, unknown>,
        ) => QueryBuilderMock
      >(),
    andWhere:
      jest.fn<
        (
          condition: string,
          parameters?: Record<string, unknown>,
        ) => QueryBuilderMock
      >(),
    execute: jest.fn<() => Promise<{ affected: number }>>(),
  };

  queryBuilderMock.update.mockImplementation(() => queryBuilderMock);
  queryBuilderMock.set.mockImplementation(() => queryBuilderMock);
  queryBuilderMock.where.mockImplementation(() => queryBuilderMock);
  queryBuilderMock.andWhere.mockImplementation(() => queryBuilderMock);

  const purchaseRepositoryMock = {
    createQueryBuilder: jest.fn<() => QueryBuilderMock>(() => queryBuilderMock),
    findOne: jest.fn<() => Promise<CreditPurchaseEntity | null>>(),
  };

  const dataSourceMock = {
    getRepository: jest.fn(() => purchaseRepositoryMock),
  };

  let creditsService: CreditsService;

  beforeEach(() => {
    jest.clearAllMocks();

    purchase.status = CreditPurchaseStatus.PENDING;
    purchase.paymentProvider = 'stripe';
    purchase.paymentProviderId = null;
    purchase.checkoutUrl = null;
    purchase.paymentAttemptedAt = null;

    queryBuilderMock.execute.mockResolvedValue({ affected: 1 });
    purchaseRepositoryMock.findOne.mockResolvedValue(purchase);

    creditsService = new CreditsService(
      dataSourceMock as unknown as DataSource,
      {} as Repository<CreditBalanceEntity>,
      {} as Repository<CreditTransactionEntity>,
    );
  });

  describe('registerStripePaymentAttempt', () => {
    it('should register the first Stripe payment attempt', async () => {
      purchase.paymentAttemptedAt = new Date();

      const result = await creditsService.registerStripePaymentAttempt(42);

      expect(result).toBe(purchase);

      expect(queryBuilderMock.update).toHaveBeenCalledWith(
        CreditPurchaseEntity,
      );

      const setArgument = queryBuilderMock.set.mock.calls[0]?.[0];

      expect(setArgument?.paymentAttemptedAt).toEqual(expect.any(Function));

      expect(queryBuilderMock.where).toHaveBeenCalledWith('id = :purchaseId', {
        purchaseId: 42,
      });

      expect(queryBuilderMock.andWhere).toHaveBeenCalledWith(
        'paymentProvider = :provider',
        { provider: 'stripe' },
      );

      expect(queryBuilderMock.execute).toHaveBeenCalled();
    });

    it('should preserve an existing payment attempt timestamp', async () => {
      const originalTimestamp = new Date('2026-12-01T10:00:00Z');
      purchase.paymentAttemptedAt = originalTimestamp;

      const result = await creditsService.registerStripePaymentAttempt(42);

      expect(result.paymentAttemptedAt).toBe(originalTimestamp);
    });

    it('should reject when the purchase does not exist', async () => {
      purchaseRepositoryMock.findOne.mockResolvedValue(null);

      await expect(
        creditsService.registerStripePaymentAttempt(42),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should reject when the purchase does not belong to Stripe', async () => {
      purchase.paymentProvider = 'mock';

      await expect(
        creditsService.registerStripePaymentAttempt(42),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should reject when the purchase is not pending', async () => {
      purchase.status = CreditPurchaseStatus.COMPLETED;

      await expect(
        creditsService.registerStripePaymentAttempt(42),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should reject when the timestamp could not be registered', async () => {
      purchase.paymentAttemptedAt = null;

      await expect(
        creditsService.registerStripePaymentAttempt(42),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('attachPaymentProviderId', () => {
    it('should attach the Stripe payment ID', async () => {
      purchase.paymentProviderId = 'payment-123';

      const result = await creditsService.attachPaymentProviderId(
        42,
        'payment-123',
      );

      expect(result.paymentProviderId).toBe('payment-123');

      expect(queryBuilderMock.set).toHaveBeenCalledWith({
        paymentProviderId: 'payment-123',
      });

      expect(queryBuilderMock.andWhere).toHaveBeenCalledWith(
        '(payment_provider_id IS NULL OR payment_provider_id = :paymentProviderId)',
        { paymentProviderId: 'payment-123' },
      );
    });

    it('should allow attaching the same payment ID again', async () => {
      purchase.paymentProviderId = 'payment-123';

      const result = await creditsService.attachPaymentProviderId(
        42,
        'payment-123',
      );

      expect(result.paymentProviderId).toBe('payment-123');
    });

    it('should reject when another payment ID is already attached', async () => {
      purchase.paymentProviderId = 'another-payment';

      await expect(
        creditsService.attachPaymentProviderId(42, 'payment-123'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should reject when the purchase does not exist', async () => {
      purchaseRepositoryMock.findOne.mockResolvedValue(null);

      await expect(
        creditsService.attachPaymentProviderId(42, 'payment-123'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should reject a non-Stripe purchase', async () => {
      purchase.paymentProvider = 'mock';

      await expect(
        creditsService.attachPaymentProviderId(42, 'payment-123'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should reject a purchase that is not pending', async () => {
      purchase.status = CreditPurchaseStatus.COMPLETED;

      await expect(
        creditsService.attachPaymentProviderId(42, 'payment-123'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('attachStripeCheckout', () => {
    it('should attach the payment ID and checkout URL', async () => {
      purchase.paymentProviderId = 'payment-123';
      purchase.checkoutUrl = 'https://checkout.example/payment-123';

      const checkoutUrl = 'https://checkout.example/payment-123';

      const result = await creditsService.attachStripeCheckout(
        42,
        'payment-123',
        checkoutUrl,
      );

      expect(result.paymentProviderId).toBe('payment-123');
      expect(result.checkoutUrl).toBe('https://checkout.example/payment-123');

      expect(queryBuilderMock.set).toHaveBeenCalledWith({
        paymentProviderId: 'payment-123',
        checkoutUrl: 'https://checkout.example/payment-123',
      });

      expect(queryBuilderMock.andWhere).toHaveBeenCalledWith(
        '(checkout_url IS NULL OR checkout_url = :checkoutUrl)',
        { checkoutUrl },
      );
    });

    it('should allow attaching the same checkout again', async () => {
      purchase.paymentProviderId = 'payment-123';
      purchase.checkoutUrl = 'https://checkout.example/payment-123';

      await expect(
        creditsService.attachStripeCheckout(
          42,
          'payment-123',
          'https://checkout.example/payment-123',
        ),
      ).resolves.toBe(purchase);
    });

    it('should reject when another payment ID is already attached', async () => {
      purchase.paymentProviderId = 'another-payment';
      purchase.checkoutUrl = 'https://checkout.example/another';

      await expect(
        creditsService.attachStripeCheckout(
          42,
          'payment-123',
          'https://checkout.example/payment-123',
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should reject when the checkout URL does not match the stored URL', async () => {
      purchase.paymentProviderId = 'payment-123';
      purchase.checkoutUrl = 'https://checkout.example/another';

      await expect(
        creditsService.attachStripeCheckout(
          42,
          'payment-123',
          'https://checkout.example/payment-123',
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should reject a non-Stripe purchase', async () => {
      purchase.paymentProvider = 'mock';

      await expect(
        creditsService.attachStripeCheckout(
          42,
          'payment-123',
          'https://checkout.example/payment-123',
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should reject a purchase that is not pending', async () => {
      purchase.status = CreditPurchaseStatus.FAILED;

      await expect(
        creditsService.attachStripeCheckout(
          42,
          'payment-123',
          'https://checkout.example/payment-123',
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should reject when the purchase does not exist', async () => {
      purchaseRepositoryMock.findOne.mockResolvedValue(null);

      await expect(
        creditsService.attachStripeCheckout(
          42,
          'payment-123',
          'https://checkout.example/payment-123',
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('findPendingPurchaseForUser', () => {
    it('should find a pending purchase belonging to the user', async () => {
      const result = await creditsService.findPendingPurchaseForUser(42, 5);

      expect(result).toBe(purchase);

      expect(purchaseRepositoryMock.findOne).toHaveBeenCalledWith({
        where: {
          id: 42,
          userId: 5,
          status: CreditPurchaseStatus.PENDING,
        },
      });
    });

    it('should return null when no matching purchase exists', async () => {
      purchaseRepositoryMock.findOne.mockResolvedValue(null);

      await expect(
        creditsService.findPendingPurchaseForUser(42, 5),
      ).resolves.toBeNull();
    });
  });

  describe('findPendingStripePurchase', () => {
    it('should find a pending Stripe purchase', async () => {
      const result = await creditsService.findPendingStripePurchase(42);

      expect(result).toBe(purchase);

      expect(purchaseRepositoryMock.findOne).toHaveBeenCalledWith({
        where: {
          id: 42,
          paymentProvider: 'stripe',
          status: CreditPurchaseStatus.PENDING,
        },
      });
    });

    it('should return null when no matching purchase exists', async () => {
      purchaseRepositoryMock.findOne.mockResolvedValue(null);

      await expect(
        creditsService.findPendingStripePurchase(42),
      ).resolves.toBeNull();
    });
  });
});
