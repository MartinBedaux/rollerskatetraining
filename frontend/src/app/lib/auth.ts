import { cookies } from 'next/headers';
import { cache } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getAuthenticatedUser = cache(async () => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('access_token');

  if (!accessToken) {
    return null;
  }

  const response = await fetch(`${API_URL}/user`, {
    method: 'GET',
    headers: {
      Cookie: `access_token=${accessToken.value}`,
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  const user = await response.json();

  return user;
});