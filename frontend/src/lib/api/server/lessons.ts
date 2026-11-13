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
     const error = await response.text();

    console.error('Upcoming lessons API error:', {
      status: response.status,
      statusText: response.statusText,
      error,
    });
    
    throw new Error('Failed to fetch upcoming lessons');
  }

  return response.json();
}



