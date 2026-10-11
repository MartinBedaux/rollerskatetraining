import { Module } from '@nestjs/common';
import { CreditsController } from './credits.controller.js';
import { CreditsService } from './credits.service.js';
import { CreditBalanceEntity } from './entities/credit-balance.entity.js';
import { CreditTransactionEntity } from './entities/credit-transaction.entity.js';
import { CreditPurchaseEntity } from './entities/credit-purchase.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CreditBalanceEntity,
      CreditTransactionEntity,
      CreditPurchaseEntity,
    ]),
  ],
  controllers: [CreditsController],
  providers: [CreditsService],
  exports: [CreditsService],
})
export class CreditsModule {}
