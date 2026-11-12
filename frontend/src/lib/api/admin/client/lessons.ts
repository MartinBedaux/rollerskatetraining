import { apiClient } from '../../client';
import type { ActionResponse } from '../../../../types/action-response.interface';
import type { LessonLevel, LessonTranslations } from '../../../../types/lesson';

export type AdminLessonInput = {
  startDate: string;
  startTime: string;
  endTime: string;
  locationId: number;
  level: LessonLevel;
  translations: LessonTranslations;
  capacity: number | null;
};

export type CreateAdminLessonInput = AdminLessonInput & {
  repeatWeekly: boolean;
  repeatUntil?: string;
};

export type UpdateAdminLessonInput = AdminLessonInput;

export async function createAdminLesson(lesson: CreateAdminLessonInput) {
  const response = await apiClient('/lesson', {
    method: 'POST',
    body: JSON.stringify(lesson),
  });

  return response.json();
}

export async function updateAdminLesson(lessonId: number, lesson: UpdateAdminLessonInput) {
  const response = await apiClient(`/lesson/${lessonId}`, {
    method: 'PUT',
    body: JSON.stringify(lesson),
  });

  return response.json();
}

export async function cancelAdminLesson(
  lessonId: number,
  cancellationReason?: string,
): Promise<ActionResponse> {
  const response = await apiClient(`/admin/lessons/${lessonId}/cancel`, {
    method: 'PUT',
    body: JSON.stringify({ cancellationReason }),
  });

  return response.json();
}
