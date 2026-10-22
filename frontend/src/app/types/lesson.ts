import { Location } from './location';

export enum LessonLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  ALL = 'all',
}

export interface Lesson {
  id: number;
  startDateTime: string;
  endDateTime: string;
  level: LessonLevel;
  title: string;
  description: string;
  location: Location;
  capacity: number | null;
  attendeeCount: number;
  attendeeIds: number[];
  waitingListIds: number[];
}