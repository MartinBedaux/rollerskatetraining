import { Location } from './location';
import type { Locale } from '@i18n/i18n.config';

export enum LessonLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  ALL = 'all',
}

export enum LessonStatus {
  SCHEDULED = 'scheduled',
  CANCELLED = 'cancelled',
}

export interface LessonTranslation {
  title: string;
  description: string;
}

export type LessonTranslations = Partial<
  Record<Locale, LessonTranslation>
>;


export interface Lesson {
  id: number;
  startDateTime: string;
  endDateTime: string;
  level: LessonLevel;
  status: LessonStatus;
  title: string;
  description: string;
  location: Location;
  capacity: number | null;
  attendeeCount: number;
  attendeeIds: number[];
  waitingListIds: number[];
}
