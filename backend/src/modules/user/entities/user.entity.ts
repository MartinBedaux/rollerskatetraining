import { BeforeInsert, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { hash } from 'bcrypt';
import { Role } from '#app/enums/role.enum.js';
import type { Locale } from '#app/common/types/locale.types.js';
import type { ShoeSize } from '../constants/shoe-sizes.js';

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

  @BeforeInsert()
  async hashPassword() {
    try {
      this.password = await hash(this.password, 10);
    } catch (error) {
      throw new Error('Failed to hash password, error: ' + error);
    }
  }
}
