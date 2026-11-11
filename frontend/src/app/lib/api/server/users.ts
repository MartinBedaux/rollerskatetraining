import 'server-only';
import { apiServer } from '@/lib/api/server';
import type { User } from '@/types/user';

export async function getCurrentUser(): Promise<User> {
  const response = await apiServer('/users', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to get current user');
  }

  return response.json();
}