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

  @Column({ type: 'int', name: 'shop_package_id', nullable: true })
  shopPackageId!: number | null;

  @Column({ type: 'int' })
  amount!: number;

  @Column({ type: 'int', name: 'amount_in_cents' })
  amountInCents!: number;

  @Column({ type: 'enum', enum: CreditPurchaseStatus })
  status!: CreditPurchaseStatus;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
    name: 'payment_provider',
  })
  paymentProvider!: string | null;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    unique: true,
    name: 'payment_provider_id',
  })
  paymentProviderId!: string | null;

  @Column({
    type: 'text',
    nullable: true,
    name: 'checkout_url',
  })
  checkoutUrl!: string | null;

  @Column({
    type: 'datetime',
    nullable: true,
    name: 'payment_attempted_at',
  })
  paymentAttemptedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
