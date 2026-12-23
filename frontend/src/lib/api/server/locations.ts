import 'server-only';
import { apiServer } from '../server';
import type { Location } from '../../../types/location';

export async function getLocations(): Promise<Location[]> {
  const response = await apiServer('/location', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch locations');
  }

  return response.json();
}