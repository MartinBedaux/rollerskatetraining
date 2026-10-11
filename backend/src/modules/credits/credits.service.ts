import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource, EntityManager, Repository } from 'typeorm';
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
    console.log('getBalance', balance);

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
}
