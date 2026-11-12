import { Lesson, LessonTranslations } from '../lesson';
import { User } from '../user';

export interface AdminLesson extends Lesson {
  attendees: User[];
  waitingList: User[];
  translations: LessonTranslations;
}