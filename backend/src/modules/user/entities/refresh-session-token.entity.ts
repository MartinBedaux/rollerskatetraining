import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { RefreshSessionEntity } from './refresh-session.entity.js';

@Entity({ name: 'refresh_session_tokens' })
@Index(['sessionId', 'usedAt'])
export class RefreshSessionTokenEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'session_id', type: 'int' })
  sessionId!: number;

  @ManyToOne(() => RefreshSessionEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'session_id' })
  session!: Relation<RefreshSessionEntity>;

  @Index({ unique: true })
  @Column({ name: 'token_hashed' })
  tokenHashed!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({
    name: 'expires_at',
    type: 'timestamp',
  })
  expiresAt!: Date;

  @Column({
    name: 'used_at',
    type: 'timestamp',
    nullable: true,
  })
  usedAt!: Date | null;

  @Column({
    name: 'replaced_by_token_id',
    type: 'int',
    nullable: true,
  })
  replacedByTokenId!: number | null;

  @Column({
    name: 'replacement_token_encrypted',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  replacementTokenEncrypted!: string | null;
}
