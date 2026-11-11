import { apiClient } from '@/lib/api/client';

export type AdminLocationInput = {
  name: string;
  street?: string;
  number?: string;
  postalCode?: string;
  city?: string;
  capacity?: number;
};

export type CreateAdminLocationInput = AdminLocationInput;

export type UpdateAdminLocationInput = AdminLocationInput;

export async function createAdminLocation(
  location: CreateAdminLocationInput,
) {
  const response = await apiClient('/location', {
    method: 'POST',
    body: JSON.stringify(location),
  });

  return response.json();
}

export async function updateAdminLocation(
  locationId: number,
  location: UpdateAdminLocationInput,
) {
  const response = await apiClient(`/location/${locationId}`, {
    method: 'PATCH',
    body: JSON.stringify(location),
  });

  return response.json();
}