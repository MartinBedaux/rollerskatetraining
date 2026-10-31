import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { ShopPackageEntity } from './shop-package.entity.js';

@Entity('shop_package_translations')
@Unique(['shopPackageId', 'locale'])
export class ShopPackageTranslationEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'shop_package_id', type: 'int' })
  shopPackageId!: number;

  @Column({ type: 'varchar', length: 10 })
  locale!: string;

  @Column({ type: 'varchar', length: 100 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @ManyToOne(
    () => ShopPackageEntity,
    (shopPackage) => shopPackage.translations,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'shop_package_id' })
  shopPackage!: Relation<ShopPackageEntity>;
}
