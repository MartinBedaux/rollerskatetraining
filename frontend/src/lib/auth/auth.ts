import 'server-only';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import type { User } from '../../types/user';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getAuthenticatedUser = cache(
  async (): Promise<User | null> => {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('access_token');

    if (!accessToken) {
      const refreshToken = cookieStore.get('refresh_token');

      if (refreshToken) {
        redirect('/users/refresh?returnUrl=%2F');
      }

      return null;
    }

    const response = await fetch(`${API_URL}/users`, {
      method: 'GET',
      headers: {
        Cookie: `access_token=${accessToken.value}`,
      },
      cache: 'no-store',
    });

    if (response.status === 401) {
      const requestHeaders = await headers();
      const returnUrl = requestHeaders.get('x-rst-path') || '/';

      redirect(
        `/users/refresh?returnUrl=${encodeURIComponent(returnUrl)}`,
      );
    }

    if (!response.ok) {
      throw new Error(
        `Failed to fetch authenticated user: ${response.status}`,
      );
    }

    return response.json();
  }
);