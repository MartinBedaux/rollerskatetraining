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
    const error = await response.json().catch(() => null);

    console.error('API error:', error);

    throw new ApiError(
      response.status,
      error?.message ?? `API request failed: ${response.status}`,
      error?.code,
    );
  }

  return response;
}

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}