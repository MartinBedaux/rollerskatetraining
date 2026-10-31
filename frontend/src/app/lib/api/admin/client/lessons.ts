import { apiClient } from '@/lib/api/client';
import type { LessonLevel, LessonTranslations } from '@/types/lesson';

export type AdminLessonInput = {
  startDateTime: string;
  endDateTime: string;
  locationId: number;
  level: LessonLevel;
  translations: LessonTranslations;
  capacity: number | null;
}

export async function createAdminLesson(lessons: AdminLessonInput[]) {
  const response = await apiClient('/lesson', {
    method: 'POST',
    body: JSON.stringify({ lessons }),
  });

  return response.json();
}

export async function updateAdminLesson(lessonId: number, lesson: AdminLessonInput) {
  const response = await apiClient(`/lesson/${lessonId}`, {
    method: 'PUT',
    body: JSON.stringify({ lesson }),
  });

  return response.json();
}
