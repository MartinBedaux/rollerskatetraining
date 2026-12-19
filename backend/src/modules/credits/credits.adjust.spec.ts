import { jest } from '@jest/globals';
import { BadRequestException } from '@nestjs/common';
import type { DataSource, Repository } from 'typeorm';
import { CreditsService } from './credits.service.js';
import type { CreditBalanceEntity } from './entities/credit-balance.entity.js';
import type { CreditTransactionEntity } from './entities/credit-transaction.entity.js';
import { CreditTransactionType } from './enums/credit-transaction-type.enum.js';

type QueryBuilderMock = {
  update: jest.Mock<() => QueryBuilderMock>;
  set: jest.Mock<(values: { credits: () => string }) => QueryBuilderMock>;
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

describe('CreditsService.adjust', () => {
  const balance = { userId: 5, credits: 10 } as CreditBalanceEntity;

  const transaction = {
    id: 1,
    userId: 5,
    amount: 5,
    type: CreditTransactionType.ADJUSTMENT,
    purchaseId: null,
    lessonId: null,
  } as CreditTransactionEntity;

  const queryBuilder: QueryBuilderMock = {
    update: jest.fn<() => QueryBuilderMock>(),
    set: jest.fn<(values: { credits: () => string }) => QueryBuilderMock>(),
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

  queryBuilder.update.mockReturnValue(queryBuilder);
  queryBuilder.set.mockReturnValue(queryBuilder);
  queryBuilder.where.mockReturnValue(queryBuilder);
  queryBuilder.andWhere.mockReturnValue(queryBuilder);

  const balanceRepository = {
    findOne: jest.fn<() => Promise<CreditBalanceEntity | null>>(),
    save: jest.fn<() => Promise<CreditBalanceEntity>>(),
    createQueryBuilder: jest.fn<() => QueryBuilderMock>(() => queryBuilder),
  };

  const transactionRepository = {
    save: jest.fn<() => Promise<CreditTransactionEntity>>(),
  };

  let service: CreditsService;

  beforeEach(() => {
    jest.clearAllMocks();

    balanceRepository.findOne.mockResolvedValue(balance);
    balanceRepository.save.mockResolvedValue(balance);
    queryBuilder.execute.mockResolvedValue({ affected: 1 });
    transactionRepository.save.mockResolvedValue(transaction);

    service = new CreditsService(
      {} as DataSource,
      balanceRepository as unknown as Repository<CreditBalanceEntity>,
      transactionRepository as unknown as Repository<CreditTransactionEntity>,
    );
  });

  it('applies a positive adjustment using a SQL parameter', async () => {
    await expect(service.adjust(5, 5)).resolves.toBe(transaction);

    const setArgument = queryBuilder.set.mock.calls[0]?.[0];

    expect(setArgument?.credits()).toBe('credits + :adjustAmount');

    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'credits + :adjustAmount > 0',
      { adjustAmount: 5 },
    );

    expect(queryBuilder.where).toHaveBeenCalledWith('userId = :userId', {
      userId: 5,
    });

    expect(transactionRepository.save).toHaveBeenCalledWith({
      userId: 5,
      amount: 5,
      type: CreditTransactionType.ADJUSTMENT,
      purchaseId: null,
      lessonId: null,
    });
  });

  it('applies a negative adjustment using a SQL parameter', async () => {
    await expect(service.adjust(5, -3)).resolves.toBe(transaction);

    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'credits + :adjustAmount > 0',
      { adjustAmount: -3 },
    );

    expect(transactionRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ amount: -3 }),
    );
  });

  it('creates a balance when the user has no existing balance', async () => {
    balanceRepository.findOne.mockResolvedValue(null);

    await service.adjust(5, 5);

    expect(balanceRepository.save).toHaveBeenCalledWith({
      userId: 5,
      credits: 0,
    });
  });

  it('rejects an adjustment when the resulting balance is not positive', async () => {
    queryBuilder.execute.mockResolvedValue({ affected: 0 });

    await expect(service.adjust(5, -10)).rejects.toBeInstanceOf(
      BadRequestException,
    );

    expect(transactionRepository.save).not.toHaveBeenCalled();
  });

  it.each([0, 1.5, NaN, Infinity, '5'])(
    'rejects an invalid adjustment amount: %s',
    async (amount) => {
      await expect(service.adjust(5, amount as number)).rejects.toBeInstanceOf(
        BadRequestException,
      );

      expect(balanceRepository.findOne).not.toHaveBeenCalled();
      expect(queryBuilder.execute).not.toHaveBeenCalled();
      expect(transactionRepository.save).not.toHaveBeenCalled();
    },
  );
});
