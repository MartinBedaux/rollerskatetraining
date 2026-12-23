import 'server-only';

import { apiServer } from '../../server';
import type { Location } from '../../../../types/location';

export async function getLocation(id: string): Promise<Location> {
  const response = await apiServer(`/location/${id}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch location');
  }

  return response.json();
}