import 'server-only';

import { apiServer } from '../../server';
import type { AdminLesson } from '../../../../types/admin/admin-lesson';

export async function getAdminLessons(): Promise<AdminLesson[]> {
  const response = await apiServer('/admin/lessons', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch lessons');
  }

  return response.json();
}

export async function getAdminPastLessons(): Promise<AdminLesson[]> {
  const response = await apiServer('/admin/past-lessons', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch past lessons');
  }

  return response.json();
}

export async function getAdminCancelledLessons(): Promise<AdminLesson[]> {
  const response = await apiServer('/admin/cancelled-lessons', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch cancelled lessons');
  }

  return response.json();
}

export async function getAdminLesson(id: string): Promise<AdminLesson> {
  const response = await apiServer(`/admin/lessons/${id}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch lesson');
  }

  return response.json();
}