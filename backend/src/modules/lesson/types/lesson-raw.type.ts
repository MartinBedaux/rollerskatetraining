export interface LessonRaw {
  translatedTitle: string | null;
  translatedDescription: string | null;
  fallbackTitle: string | null;
  fallbackDescription: string | null;
  attendeeCount: number;
  attendeeIds?: string;
  waitingListIds?: string;
}
