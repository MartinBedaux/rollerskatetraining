import { LessonEntity } from '#app/modules/lesson/entities/lesson.entity.js';
import { UserEntity } from '#app/modules/user/entities/user.entity.js';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Index(['lessonId', 'userId'], { unique: true })
@Entity('waiting_list')
export class WaitingListEntity {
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

  @CreateDateColumn({ name: 'add_date', type: 'datetime' })
  addDate!: Date;

  @Column({ name: 'cancel_date', type: 'datetime', nullable: true })
  cancelDate!: Date | null;
}
