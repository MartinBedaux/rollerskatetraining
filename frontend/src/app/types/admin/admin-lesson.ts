import { Lesson, LessonTranslations } from '@/types/lesson';
import { User } from '@/types/user';

export interface AdminLesson extends Lesson {
  attendees: User[];
  waitingList: User[];
  translations: LessonTranslations;
}