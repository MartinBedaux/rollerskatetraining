import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Role } from '#app/enums/role.enum.js';
import type { Locale } from '#app/common/types/locale.types.js';
import type { ShoeSize } from '../constants/shoe-sizes.js';
import { RegistrationSourceEntity } from '#app/modules/registration-source/entities/registration-source.entity.js';

@Entity({ name: 'users' })
export class UserEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  email!: string;

  @Column({ default: '' })
  image!: string;

  @Column({ select: false })
  password!: string;

  @Column({ name: 'first_name' })
  firstName!: string;

  @Column({ name: 'last_name' })
  lastName!: string;

  @Column({ default: '', name: 'middle_name' })
  middleName!: string;

  @Column({ default: '', name: 'nick_name' })
  nickName!: string;

  @Column({
    type: 'varchar',
    length: 20,
    unique: true,
    nullable: true,
    name: 'phone_number',
  })
  phoneNumber!: string | null;

  @Column({
    type: 'date',
    name: 'birth_date',
    nullable: true,
  })
  birthDate!: Date | null;

  @Column({
    name: 'has_own_skates',
    type: 'boolean',
    default: false,
  })
  hasOwnSkates!: boolean;

  @Column({
    name: 'shoe_size',
    type: 'smallint',
    nullable: true,
  })
  shoeSize!: ShoeSize | null;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.USER,
  })
  role!: Role;

  @Column({ default: false, name: 'email_verified' })
  emailVerified!: boolean;

  @Column({
    name: 'preferred_locale',
    type: 'varchar',
    length: 5,
    nullable: true,
  })
  preferredLocale!: Locale | null;

  @ManyToOne(() => RegistrationSourceEntity, { nullable: true })
  @JoinColumn({ name: 'registration_source_id' })
  registrationSource!: Relation<RegistrationSourceEntity> | null;

  @Column({
    name: 'registration_source_other',
    type: 'text',
    nullable: true,
  })
  registrationSourceOther!: string | null;

  @Column({
    name: 'failed_login_attempts',
    type: 'int',
    default: 0,
  })
  failedLoginAttempts!: number;

  @Column({
    name: 'failed_login_attempts_started_at',
    type: 'timestamp',
    nullable: true,
  })
  failedLoginAttemptsStartedAt!: Date | null;

  @Column({
    name: 'login_locked_until',
    type: 'timestamp',
    nullable: true,
  })
  loginLockedUntil!: Date | null;

  @Column({
    name: 'token_version',
    type: 'int',
    default: 0,
  })
  tokenVersion!: number;
}
