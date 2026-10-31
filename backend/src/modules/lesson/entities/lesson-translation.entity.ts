import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { LessonEntity } from './lesson.entity.js';

@Entity('lesson_translations')
@Unique(['lessonId', 'locale'])
export class LessonTranslationEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'lesson_id', type: 'int' })
  lessonId!: number;

  @Column({ type: 'varchar', length: 10 })
  locale!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @ManyToOne(() => LessonEntity, (lesson) => lesson.translations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'lesson_id' })
  lesson!: Relation<LessonEntity>;
}
