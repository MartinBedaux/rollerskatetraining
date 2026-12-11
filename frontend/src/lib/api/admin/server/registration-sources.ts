import 'server-only';
import { apiServer } from '../../server';
import type { AdminRegistrationSource } from '../../../../types/admin/admin-registration-source';

export async function getAdminRegistrationSources(): Promise<
  AdminRegistrationSource[]
> {
  const response = await apiServer('/admin/registration-sources', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch registration sources');
  }

  return response.json();
}

export async function getAdminRegistrationSource(
  id: string,
): Promise<AdminRegistrationSource> {
  const response = await apiServer(`/admin/registration-sources/${id}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch registration source');
  }

  return response.json();
}