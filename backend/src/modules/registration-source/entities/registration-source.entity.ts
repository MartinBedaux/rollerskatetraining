import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { RegistrationSourceTranslationEntity } from './registration-source-translation.entity.js';

@Entity('registration_sources')
export class RegistrationSourceEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @Column({ name: 'is_other', default: false })
  isOther!: boolean;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @OneToMany(
    () => RegistrationSourceTranslationEntity,
    (translation) => translation.registrationSource,
    { cascade: ['insert', 'update'] },
  )
  translations!: Relation<RegistrationSourceTranslationEntity[]>;
}
