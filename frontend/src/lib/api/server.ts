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
): Promise<Response> {
  const authHeaders = await getAuthHeaders();

  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const authenticationHeaders = new Headers(authHeaders);

  authenticationHeaders.forEach((value, key) => {
    headers.set(key, value);
  });

  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });
}