import { Lesson } from '@/types/lesson.js';
import { User } from '@/types/user.js';

export interface AdminLesson extends Lesson {
  attendees: User[];
  waitingList: User[];
}