const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function apiClient(
  endpoint: string,
  options: RequestInit = {},
) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    // throw new Error(`API request failed: ${response.status}`);
    const error = await response.json().catch(() => null);

    console.error('API error:', error);

    throw new Error(
      error?.message ?? `API request failed: ${response.status}`,
    );
  }

  return response;
}