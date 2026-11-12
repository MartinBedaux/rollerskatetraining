import 'server-only';

import { apiServer } from '../../server';
import { Location } from '../../../../types/location';

export async function getLocation(id: string): Promise<Location> {
  const response = await apiServer(`/location/${id}`);

  return response.json();
}