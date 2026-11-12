import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { LocationEntity } from '#app/modules/location/entities/location.entity.js';
import { LessonLevel } from '#app/modules/lesson/enums/lesson-level.enum.js';
import { LessonTranslationEntity } from './lesson-translation.entity.js';
import { LessonStatus } from '../enums/lesson-status.enum.js';

@Entity('lessons')
export class LessonEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'datetime', name: 'start_date_time' })
  startDateTime!: Date;

  @Column({ type: 'datetime', name: 'end_date_time' })
  endDateTime!: Date;

  @Column({ name: 'location_id' })
  locationId!: number;

  @Column({
    type: 'enum',
    enum: LessonLevel,
  })
  level!: LessonLevel;

  @Column({
    type: 'enum',
    enum: LessonStatus,
    default: LessonStatus.SCHEDULED,
  })
  status!: LessonStatus;

  @Column({
    type: 'datetime',
    name: 'cancelled_at',
    nullable: true,
  })
  cancelledAt!: Date | null;

  @Column({
    type: 'text',
    name: 'cancellation_reason',
    nullable: true,
  })
  cancellationReason!: string | null;

  @Column({ default: '' })
  title!: string;

  @Column({ default: '' })
  description!: string;

  @ManyToOne(() => LocationEntity)
  @JoinColumn({ name: 'location_id' })
  location!: LocationEntity;

  @Column({ type: 'int', nullable: true })
  capacity!: number | null;

  @OneToMany(
    () => LessonTranslationEntity,
    (translation) => translation.lesson,
    { cascade: ['insert', 'update'] },
  )
  translations!: Relation<LessonTranslationEntity[]>;
}
