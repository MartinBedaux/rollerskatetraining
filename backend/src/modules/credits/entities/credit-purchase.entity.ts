import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from '#app/modules/user/entities/user.entity.js';
import { CreditPurchaseStatus } from '../enums/credit-purchase-status.enum.js';

@Entity('credit_purchases')
export class CreditPurchaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int', name: 'user_id' })
  userId!: number;

  @ManyToOne(() => UserEntity, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;

  @Column({ type: 'int' })
  amount!: number;

  @Column({ type: 'int', name: 'amount_in_cents' })
  amountInCents!: number;

  @Column({ type: 'enum', enum: CreditPurchaseStatus })
  status!: CreditPurchaseStatus;

  @Column({ nullable: true, unique: true, name: 'payment_provider_id' })
  paymentProviderId!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
