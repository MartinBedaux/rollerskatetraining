import 'server-only';
import { apiServer } from '@/lib/api/server';
import type { Lesson } from '@/types/lesson';

export async function getLessons(
  page = 1,
  limit = 20,
  level = '',
): Promise<Lesson[]> {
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


