import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { LocationEntity } from '../location/location.entity.js';
import { LessonLevel } from '#app/enums/lesson-level.enum.js';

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

  @Column({ default: '' })
  title!: string;

  @Column({ default: '' })
  description!: string;

  @ManyToOne(() => LocationEntity)
  @JoinColumn({ name: 'location_id' })
  location!: LocationEntity;

  @Column({ type: 'int', nullable: true })
  capacity!: number | null;
}
