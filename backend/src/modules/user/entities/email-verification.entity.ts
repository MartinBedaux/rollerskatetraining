import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'email_verification' })
export class EmailVerificationEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column({ name: 'user_id', type: 'int' })
  userId!: number;

  @Index({ unique: true })
  @Column({ name: 'token_hashed' })
  tokenHashed!: string;

  @Column({ name: 'expires_at' })
  expiresAt!: Date;

  @Column({ name: 'token_valid', default: true })
  tokenValid!: boolean;

  @Column({ name: 'token_used', default: false })
  tokenUsed!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
