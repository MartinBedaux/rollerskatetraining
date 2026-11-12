import 'server-only';
import { apiServer } from '../server';
import type { Lesson } from '../../../types/lesson';

export async function getLessons(): Promise<Lesson[]> {
  const response = await apiServer('/lessons', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch lessons');
  }

  return response.json();
}

export async function getLesson(id: string): Promise<Lesson> {
  const response = await apiServer(`/lessons/${id}`);

  return response.json();
}


