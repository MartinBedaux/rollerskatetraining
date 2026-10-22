import { apiClient } from '@/lib/api/client';
import type { LessonLevel } from '@/types/lesson';

export type CreateAdminLessonInput = {
  startDateTime: string;
  endDateTime: string;
  locationId: number;
  level: LessonLevel;
  title: string;
  description: string;
  capacity: number | null;
}

export async function createAdminLesson(lessons: CreateAdminLessonInput[]) {
  const response = await apiClient('/lesson', {
    method: 'POST',
    body: JSON.stringify({ lessons }),
  });

  return response.json();
}

export async function updateAdminLesson(lessonId: number, lesson: CreateAdminLessonInput) {
  const response = await apiClient(`/lesson/${lessonId}`, {
    method: 'PUT',
    body: JSON.stringify({ lesson }),
  });

  return response.json();
}
