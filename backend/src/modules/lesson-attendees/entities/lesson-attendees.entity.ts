import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { LessonEntity } from '#app/modules/lesson/entities/lesson.entity.js';
import { UserEntity } from '#app/modules/user/entities/user.entity.js';

@Index(['lessonId', 'userId'], { unique: true })
@Entity('lesson_attendees')
export class LessonAttendeesEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => LessonEntity)
  @JoinColumn({ name: 'lesson_id' })
  lesson!: LessonEntity;

  @Column({ name: 'lesson_id' })
  lessonId!: number;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;

  @Column({ name: 'user_id' })
  userId!: number;

  @Column({ name: 'add_date', type: 'datetime' })
  addDate!: Date;

  @Column({ name: 'cancel_date', type: 'datetime', nullable: true })
  cancelDate!: Date | null;
}
