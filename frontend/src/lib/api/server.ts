import 'server-only';
import { cookies } from 'next/headers';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getAuthHeaders(): Promise<HeadersInit> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('access_token');

  if (!accessToken) {
    return {};
  }

  return {
    Cookie: `access_token=${accessToken.value}`,
  };
}

export async function apiServer(
  endpoint: string,
  options: RequestInit = {},
) {
  const authHeaders = await getAuthHeaders();

  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...options.headers,
    },
  });
}