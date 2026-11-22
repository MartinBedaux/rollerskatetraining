import { ActionResponse } from '../../../types/action-response.interface';
import { apiClient } from '../client';

export interface CreateContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function sendContactMessage(
  data: CreateContactMessage,
): Promise<ActionResponse> {
  const response = await apiClient('/contact', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  return response.json();
}