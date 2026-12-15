import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource, EntityManager, IsNull, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreditBalanceEntity } from './entities/credit-balance.entity.js';
import { CreditTransactionEntity } from './entities/credit-transaction.entity.js';
import { CreditPurchaseEntity } from './entities/credit-purchase.entity.js';
import { CreditPurchaseStatus } from './enums/credit-purchase-status.enum.js';
import { CreditTransactionType } from './enums/credit-transaction-type.enum.js';
import { CreditPurchaseDto } from './dto/credit-purchase.dto.js';

@Injectable()
export class CreditsService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(CreditBalanceEntity)
    private readonly creditBalanceRepository: Repository<CreditBalanceEntity>,

    @InjectRepository(CreditTransactionEntity)
    private readonly creditTransactionRepository: Repository<CreditTransactionEntity>,
  ) {}

  async getBalance(userId: number): Promise<number> {
    const balance = await this.creditBalanceRepository.findOne({
      where: { userId },
    });

    return balance?.credits ?? 0;
  }

  async purchase(
    userId: number,
    purchaseDto: CreditPurchaseDto,
  ): Promise<CreditPurchaseEntity> {
    return this.dataSource.transaction(async (manager) => {
      const balanceRepository = manager.getRepository(CreditBalanceEntity);
      const purchaseRepository = manager.getRepository(CreditPurchaseEntity);
      const transactionRepository = manager.getRepository(
        CreditTransactionEntity,
      );

      const { amount, amountInCents, paymentProviderId } = purchaseDto;

      const balance = await balanceRepository.findOne({
        where: { userId },
      });
      if (!balance) {
        await balanceRepository.save({ userId, credits: 0 });
      }

      await balanceRepository.increment({ userId }, 'credits', amount);

      const purchase = await purchaseRepository.save({
        userId,
        amount,
        amountInCents,
        status: CreditPurchaseStatus.COMPLETED,
        paymentProviderId,
      });

      await transactionRepository.save({
        userId,
        amount,
        type: CreditTransactionType.PURCHASE,
        purchaseId: purchase.id,
        lessonId: null,
      });

      return purchase;
    });
  }

  async refundPurchase(purchaseId: number): Promise<CreditPurchaseEntity> {
    return this.dataSource.transaction(async (manager) => {
      const balanceRepository = manager.getRepository(CreditBalanceEntity);
      const purchaseRepository = manager.getRepository(CreditPurchaseEntity);
      const transactionRepository = manager.getRepository(
        CreditTransactionEntity,
      );

      const purchase = await purchaseRepository.findOne({
        where: {
          id: purchaseId,
        },
      });

      if (!purchase) {
        throw new BadRequestException('Purchase not found');
      }

      if (purchase.status !== CreditPurchaseStatus.COMPLETED) {
        throw new BadRequestException(
          'Only completed purchases can be refunded',
        );
      }

      const result = await balanceRepository
        .createQueryBuilder()
        .update(CreditBalanceEntity)
        .set({
          credits: () => `credits - ${purchase.amount}`,
        })
        .where('userId = :userId', {
          userId: purchase.userId,
        })
        .andWhere('credits >= :amount', {
          amount: purchase.amount,
        })
        .execute();

      if (result.affected !== 1) {
        throw new BadRequestException(
          'User does not have enough credits for this refund',
        );
      }

      purchase.status = CreditPurchaseStatus.REFUNDED;

      const updatedPurchase = await purchaseRepository.save(purchase);

      await transactionRepository.save({
        userId: purchase.userId,
        amount: purchase.amount,
        type: CreditTransactionType.REFUND,
        purchaseId: purchase.id,
        lessonId: null,
      });

      return updatedPurchase;
    });
  }

  async refundCancelledLesson(
    userId: number,
    lessonId: number,
    manager: EntityManager,
  ): Promise<CreditTransactionEntity> {
    return this.refund(
      userId,
      1,
      CreditTransactionType.LESSON_CANCELLATION_REFUND,
      null,
      lessonId,
      manager,
    );
  }

  async consume(
    userId: number,
    lessonId: number,
    manager: EntityManager,
  ): Promise<CreditTransactionEntity | null> {
    const balanceRepository = manager.getRepository(CreditBalanceEntity);
    const transactionRepository = manager.getRepository(
      CreditTransactionEntity,
    );

    const result = await balanceRepository
      .createQueryBuilder()
      .update(CreditBalanceEntity)
      .set({
        credits: () => 'credits - 1',
      })
      .where('userId = :userId', { userId })
      .andWhere('credits > 0')
      .execute();

    if (result.affected !== 1) {
      return null;
    }

    return transactionRepository.save({
      userId,
      amount: -1,
      type: CreditTransactionType.LESSON_ATTENDANCE,
      purchaseId: null,
      lessonId,
    });
  }

  async refund(
    userId: number,
    amount: number = 1,
    creditTransactionType: CreditTransactionType = CreditTransactionType.REFUND,
    purchaseId: number | null = null,
    lessonId: number | null = null,
    manager: EntityManager,
  ) {
    const balanceRepository = manager.getRepository(CreditBalanceEntity);
    const transactionRepository = manager.getRepository(
      CreditTransactionEntity,
    );

    await balanceRepository.increment({ userId }, 'credits', amount);

    return transactionRepository.save({
      userId,
      amount: amount,
      type: creditTransactionType,
      purchaseId: purchaseId ?? null,
      lessonId: lessonId ?? null,
    });
  }

  async adjust(userId: number, amount: number) {
    const balance = await this.creditBalanceRepository.findOne({
      where: { userId },
    });
    if (!balance) {
      await this.creditBalanceRepository.save({ userId, credits: 0 });
    }

    const result = await this.creditBalanceRepository
      .createQueryBuilder()
      .update(CreditBalanceEntity)
      .set({
        credits: () => `credits + ${amount}`,
      })
      .where('userId = :userId', { userId })
      .andWhere(`credits + ${amount} > 0`)
      .execute();

    if (result.affected !== 1) {
      throw new BadRequestException('Not enough credits');
    }

    return this.creditTransactionRepository.save({
      userId,
      amount,
      type: CreditTransactionType.ADJUSTMENT,
      purchaseId: null,
      lessonId: null,
    });
  }

  async createPendingPurchase(
    userId: number,
    shopPackageId: number,
    amount: number,
    amountInCents: number,
    paymentProvider: string,
  ): Promise<CreditPurchaseEntity> {
    return this.dataSource.transaction(async (manager) => {
      const purchaseRepository = manager.getRepository(CreditPurchaseEntity);

      return purchaseRepository.save({
        userId,
        shopPackageId,
        amount,
        amountInCents,
        status: CreditPurchaseStatus.PENDING,
        paymentProvider,
      });
    });
  }

  async registerStripePaymentAttempt(
    purchaseId: number,
  ): Promise<CreditPurchaseEntity> {
    const purchaseRepository =
      this.dataSource.getRepository(CreditPurchaseEntity);

    await purchaseRepository
      .createQueryBuilder()
      .update(CreditPurchaseEntity)
      .set({
        paymentAttemptedAt: () =>
          'COALESCE(payment_attempted_at, CURRENT_TIMESTAMP)',
      })
      .where('id = :purchaseId', { purchaseId })
      .andWhere('paymentProvider = :provider', { provider: 'stripe' })
      .andWhere('status = :status', {
        status: CreditPurchaseStatus.PENDING,
      })
      .execute();

    const purchase = await purchaseRepository.findOne({
      where: { id: purchaseId },
    });

    if (
      !purchase ||
      purchase.paymentProvider !== 'stripe' ||
      purchase.status !== CreditPurchaseStatus.PENDING ||
      !purchase.paymentAttemptedAt
    ) {
      throw new BadRequestException(
        'Stripe payment attempt could not be registered',
      );
    }

    return purchase;
  }

  async setPaymentProviderId(
    purchaseId: number,
    paymentProviderId: string,
  ): Promise<CreditPurchaseEntity> {
    const purchaseRepository =
      this.dataSource.getRepository(CreditPurchaseEntity);

    const purchase = await purchaseRepository.findOne({
      where: { id: purchaseId },
    });

    if (!purchase) {
      throw new BadRequestException('Purchase not found');
    }

    if (purchase.status !== CreditPurchaseStatus.PENDING) {
      throw new BadRequestException(
        'Only pending purchases can receive a payment ID',
      );
    }

    if (purchase.paymentProviderId !== null) {
      throw new BadRequestException('Payment ID is already set');
    }

    purchase.paymentProviderId = paymentProviderId;

    return purchaseRepository.save(purchase);
  }

  async attachPaymentProviderId(
    purchaseId: number,
    paymentProviderId: string,
  ): Promise<CreditPurchaseEntity> {
    const purchaseRepository =
      this.dataSource.getRepository(CreditPurchaseEntity);

    await purchaseRepository
      .createQueryBuilder()
      .update(CreditPurchaseEntity)
      .set({ paymentProviderId })
      .where('id = :purchaseId', { purchaseId })
      .andWhere('paymentProvider = :provider', { provider: 'stripe' })
      .andWhere('status = :status', {
        status: CreditPurchaseStatus.PENDING,
      })
      .andWhere(
        '(payment_provider_id IS NULL OR payment_provider_id = :paymentProviderId)',
        { paymentProviderId },
      )
      .execute();

    const purchase = await purchaseRepository.findOne({
      where: { id: purchaseId },
    });

    if (
      !purchase ||
      purchase.paymentProvider !== 'stripe' ||
      purchase.status !== CreditPurchaseStatus.PENDING ||
      purchase.paymentProviderId !== paymentProviderId
    ) {
      throw new BadRequestException(
        'Stripe payment ID could not be attached to purchase',
      );
    }

    return purchase;
  }

  async attachStripeCheckout(
    purchaseId: number,
    paymentProviderId: string,
    checkoutUrl: string,
  ): Promise<CreditPurchaseEntity> {
    const purchaseRepository =
      this.dataSource.getRepository(CreditPurchaseEntity);

    await purchaseRepository
      .createQueryBuilder()
      .update(CreditPurchaseEntity)
      .set({
        paymentProviderId,
        checkoutUrl,
      })
      .where('id = :purchaseId', { purchaseId })
      .andWhere('paymentProvider = :provider', { provider: 'stripe' })
      .andWhere('status = :status', {
        status: CreditPurchaseStatus.PENDING,
      })
      .andWhere(
        '(payment_provider_id IS NULL OR payment_provider_id = :paymentProviderId)',
        { paymentProviderId },
      )
      .andWhere('(checkout_url IS NULL OR checkout_url = :checkoutUrl)', {
        checkoutUrl,
      })
      .execute();

    const purchase = await purchaseRepository.findOne({
      where: { id: purchaseId },
    });

    if (
      !purchase ||
      purchase.paymentProvider !== 'stripe' ||
      purchase.status !== CreditPurchaseStatus.PENDING ||
      purchase.paymentProviderId !== paymentProviderId ||
      purchase.checkoutUrl !== checkoutUrl
    ) {
      throw new BadRequestException(
        'Stripe checkout could not be attached to purchase',
      );
    }

    return purchase;
  }

  async completePurchase(
    purchaseId: number,
    paymentProviderId: string,
  ): Promise<CreditPurchaseEntity> {
    return this.dataSource.transaction(async (manager) => {
      const purchaseRepository = manager.getRepository(CreditPurchaseEntity);
      const balanceRepository = manager.getRepository(CreditBalanceEntity);
      const transactionRepository = manager.getRepository(
        CreditTransactionEntity,
      );

      // Lock purchase during processing
      const purchase = await purchaseRepository.findOne({
        where: { id: purchaseId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!purchase) {
        throw new BadRequestException('Purchase not found');
      }

      if (purchase.paymentProviderId !== paymentProviderId) {
        throw new BadRequestException('Payment provider ID does not match');
      }

      // Idempotency: do not process the same purchase twice
      if (purchase.status === CreditPurchaseStatus.COMPLETED) {
        return purchase;
      }

      if (purchase.status !== CreditPurchaseStatus.PENDING) {
        throw new BadRequestException(
          'Only pending purchases can be completed',
        );
      }

      let balance = await balanceRepository.findOne({
        where: { userId: purchase.userId },
      });

      if (!balance) {
        balance = await balanceRepository.save({
          userId: purchase.userId,
          credits: 0,
        });
      }

      await balanceRepository.increment(
        { userId: purchase.userId },
        'credits',
        purchase.amount,
      );

      purchase.status = CreditPurchaseStatus.COMPLETED;
      const completedPurchase = await purchaseRepository.save(purchase);

      await transactionRepository.save({
        userId: purchase.userId,
        amount: purchase.amount,
        type: CreditTransactionType.PURCHASE,
        purchaseId: purchase.id,
        lessonId: null,
      });

      return completedPurchase;
    });
  }

  async failPurchase(
    purchaseId: number,
    paymentProviderId: string,
  ): Promise<CreditPurchaseEntity> {
    return this.dataSource.transaction(async (manager) => {
      const purchaseRepository = manager.getRepository(CreditPurchaseEntity);

      const purchase = await purchaseRepository.findOne({
        where: { id: purchaseId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!purchase) {
        throw new BadRequestException('Purchase not found');
      }

      if (purchase.paymentProviderId !== paymentProviderId) {
        throw new BadRequestException('Payment provider ID does not match');
      }

      // A payment that has already failed does not need to be reprocessed.
      if (purchase.status === CreditPurchaseStatus.FAILED) {
        return purchase;
      }

      if (purchase.status !== CreditPurchaseStatus.PENDING) {
        throw new BadRequestException(
          'Only pending purchases can be marked as failed',
        );
      }

      purchase.status = CreditPurchaseStatus.FAILED;

      return purchaseRepository.save(purchase);
    });
  }

  async findPurchaseByPaymentProviderId(
    paymentProviderId: string,
  ): Promise<CreditPurchaseEntity | null> {
    return this.dataSource.getRepository(CreditPurchaseEntity).findOne({
      where: {
        paymentProviderId,
      },
    });
  }

  async failPendingPurchase(purchaseId: number): Promise<CreditPurchaseEntity> {
    const purchaseRepository =
      this.dataSource.getRepository(CreditPurchaseEntity);

    const result = await purchaseRepository.update(
      {
        id: purchaseId,
        status: CreditPurchaseStatus.PENDING,
        paymentProviderId: IsNull(),
      },
      {
        status: CreditPurchaseStatus.FAILED,
      },
    );

    if (result.affected !== 1) {
      throw new BadRequestException(
        'Pending purchase could not be marked as failed',
      );
    }

    const purchase = await purchaseRepository.findOne({
      where: { id: purchaseId },
    });

    if (!purchase) {
      throw new BadRequestException('Purchase not found');
    }

    return purchase;
  }

  async findPurchaseForUser(
    purchaseId: number,
    userId: number,
  ): Promise<CreditPurchaseEntity | null> {
    return this.dataSource.getRepository(CreditPurchaseEntity).findOne({
      where: {
        id: purchaseId,
        userId,
      },
    });
  }

  async findPendingPurchaseForUser(
    purchaseId: number,
    userId: number,
  ): Promise<CreditPurchaseEntity | null> {
    return this.dataSource.getRepository(CreditPurchaseEntity).findOne({
      where: {
        id: purchaseId,
        userId,
        status: CreditPurchaseStatus.PENDING,
      },
    });
  }

  async findPendingStripePurchase(
    purchaseId: number,
  ): Promise<CreditPurchaseEntity | null> {
    return this.dataSource.getRepository(CreditPurchaseEntity).findOne({
      where: {
        id: purchaseId,
        paymentProvider: 'stripe',
        status: CreditPurchaseStatus.PENDING,
      },
    });
  }
}
