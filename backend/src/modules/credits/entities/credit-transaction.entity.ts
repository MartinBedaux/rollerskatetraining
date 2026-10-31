import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from '#app/modules/user/entities/user.entity.js';
import { CreditTransactionType } from '../enums/credit-transaction-type.enum.js';
import { CreditPurchaseEntity } from './credit-purchase.entity.js';
import { LessonEntity } from '#app/modules/lesson/entities/lesson.entity.js';

@Entity('credit_transactions')
export class CreditTransactionEntity {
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

  @Column({
    type: 'enum',
    enum: CreditTransactionType,
  })
  type!: CreditTransactionType;

  @Column({ nullable: true, name: 'purchase_id' })
  purchaseId!: number | null;

  @ManyToOne(() => CreditPurchaseEntity, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'purchase_id' })
  purchase!: CreditPurchaseEntity | null;

  @Column({ nullable: true, name: 'lesson_id' })
  lessonId!: number | null;

  @ManyToOne(() => LessonEntity, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'lesson_id' })
  lesson!: LessonEntity | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
