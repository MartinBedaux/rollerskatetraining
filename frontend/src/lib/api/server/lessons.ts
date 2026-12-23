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

  if (!response.ok) {
    throw new Error('Failed to fetch lesson');
  }

  return response.json();
}


export async function getUserLessons(locale?: string): Promise<Lesson[]> {
  const query = locale ? `?locale=${encodeURIComponent(locale)}` : '';
  const response = await apiServer(`/lessonattendees/user${query}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch user lessons');
  }

  return response.json();
}

export async function getUpcomingLessons(locale?: string): Promise<Lesson[]> {
  const query = locale ? `?locale=${encodeURIComponent(locale)}` : '';
  const response = await apiServer(`/lessons/upcoming${query}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    console.error('Upcoming lessons API request failed:', {
      status: response.status,
    });

    throw new Error('Failed to fetch upcoming lessons');
  }

  return response.json();
}



