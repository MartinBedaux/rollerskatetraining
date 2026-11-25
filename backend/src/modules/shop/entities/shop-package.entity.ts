import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { ShopPackageEligibilityType } from '../enums/shop-package-eligibility-type.enum.js';
import { ShopPackageTranslationEntity } from './shop-package-translation.entity.js';

@Entity('shop_packages')
export class ShopPackageEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  credits!: number;

  @Column({ type: 'int', name: 'price_in_cents' })
  priceInCents!: number;

  @Column({
    type: 'enum',
    enum: ShopPackageEligibilityType,
    default: ShopPackageEligibilityType.REGULAR,
    name: 'eligibility_type',
  })
  eligibilityType!: ShopPackageEligibilityType;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive!: boolean;

  @Column({ type: 'datetime', nullable: true, name: 'starts_at' })
  startsAt!: Date | null;

  @Column({ type: 'datetime', nullable: true, name: 'ends_at' })
  endsAt!: Date | null;

  @Column({ type: 'int', default: 0, name: 'sort_order' })
  sortOrder!: number;

  @CreateDateColumn({ type: 'datetime', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(
    () => ShopPackageTranslationEntity,
    (translation) => translation.shopPackage,
    { cascade: ['insert', 'update'] },
  )
  translations!: Relation<ShopPackageTranslationEntity[]>;
}
