import { apiClient } from '../client';
import type { User } from '../../../types/user';
import type { ActionResponse } from '../../../types/action-response.interface';
import type { Locale } from '@i18n/i18n.config';

export async function login(email: string, password: string): Promise<ActionResponse> {
  const response = await apiClient('/users/login', {
    method: 'POST',
    body: JSON.stringify({
      user: {
        email,
        password,
      },
    }),
  });

  return response.json();
}

export async function savePreferredLocale(locale: Locale): Promise<ActionResponse> {
  const response = await apiClient('/users/preferred-locale', {
    method: 'PATCH',
    body: JSON.stringify({
      locale,
    }),
  });

  return response.json();
}

export interface RegisterUserInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  nickName?: string;
  phoneNumber?: string;
  birthDate?: string;
  hasOwnSkates: boolean;
  shoeSize?: number;
  registrationSourceId: number;
  registrationSourceOther?: string;
}

export interface RegistrationSource {
  id: number;
  name: string;
  isOther: boolean;
}

export async function getRegistrationSources(
  locale: Locale,
): Promise<RegistrationSource[]> {
  const response = await apiClient('/registration-sources', {
    headers: {
      'Accept-Language': locale,
    },
  });

  return response.json();
}

export async function register(input: RegisterUserInput): Promise<ActionResponse> {
  const response = await apiClient('/users/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });

  return response.json();
}

export async function verifyEmail(token: string): Promise<ActionResponse> {
  const response = await apiClient('/users/verify-email', {
    method: 'POST',
    body: JSON.stringify({
      token,
    }),
  });

  return response.json();
}

export async function resendVerificationEmail(): Promise<ActionResponse> {
  const response = await apiClient('/users/resend-verification-email', {
    method: 'POST',
  });

  return response.json();
}

export async function forgotPassword(email: string): Promise<ActionResponse> {
  const response = await apiClient('/users/forgot-password', {
    method: 'POST',
    body: JSON.stringify({
      email,
    }),
  });

  return response.json();
}

export async function resetPassword(token: string, password: string): Promise<ActionResponse> {
  const response = await apiClient('/users/reset-password', {
    method: 'POST',
    body: JSON.stringify({
      token,
      password,
    }),
  });

  return response.json();
}

export async function getCurrentUser(): Promise<User> {
  const response = await apiClient('/users');

  return response.json();
}

export async function logout(): Promise<ActionResponse> {
  const response = await apiClient('/users/logout', {
    method: 'POST',
  });

  return response.json();
}

export interface UpdateUserInput {
  email: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  nickName?: string;
  phoneNumber?: string;
  birthDate?: string;
  hasOwnSkates: boolean;
  shoeSize?: number;
}

export async function updateUser(input: UpdateUserInput): Promise<ActionResponse> {
  const response = await apiClient('/users', {
    method: 'PUT',
    body: JSON.stringify(input),
  });

  return response.json();
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export async function changePassword(
  input: ChangePasswordInput,
): Promise<ActionResponse> {
  const response = await apiClient('/users/change-password', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });

  return response.json();
}