import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { RegistrationSourceEntity } from './registration-source.entity.js';

@Entity('registration_source_translations')
@Unique(['registrationSourceId', 'locale'])
export class RegistrationSourceTranslationEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'registration_source_id', type: 'int' })
  registrationSourceId!: number;

  @Column({ type: 'varchar', length: 10 })
  locale!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @ManyToOne(
    () => RegistrationSourceEntity,
    (registrationSource) => registrationSource.translations,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'registration_source_id' })
  registrationSource!: Relation<RegistrationSourceEntity>;
}
