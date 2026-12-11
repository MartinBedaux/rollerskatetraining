import { apiClient } from '../../client';
import type { ActionResponse } from '../../../../types/action-response.interface';
import type {
  AdminRegistrationSourceInput,
  ReorderAdminRegistrationSourcesInput,
} from '../../../../types/admin/admin-registration-source';

export async function createAdminRegistrationSource(
  registrationSource: AdminRegistrationSourceInput,
) {
  const response = await apiClient('/admin/registration-sources', {
    method: 'POST',
    body: JSON.stringify(registrationSource),
  });

  return response.json();
}

export async function updateAdminRegistrationSource(
  id: number,
  registrationSource: AdminRegistrationSourceInput,
) {
  const response = await apiClient(`/admin/registration-sources/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(registrationSource),
  });

  return response.json();
}

export async function setAdminRegistrationSourceActive(
  id: number,
  isActive: boolean,
) {
  const response = await apiClient(`/admin/registration-sources/${id}/active`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  });

  return response.json();
}

export async function reorderAdminRegistrationSources(
  input: ReorderAdminRegistrationSourcesInput,
): Promise<ActionResponse> {
  const response = await apiClient('/admin/registration-sources/order', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });

  return response.json();
}