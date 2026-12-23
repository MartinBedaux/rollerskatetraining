const API_URL = process.env.NEXT_PUBLIC_API_URL;

// A single shared refresh request for concurrent API requests.
let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${API_URL}/users/refresh`, {
          method: 'POST',
          credentials: 'include',
        });

        return response.ok;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

function isAuthenticationEndpoint(endpoint: string): boolean {
  const pathname = endpoint.split('?')[0];

  return [
    '/users/login',
    '/users/refresh',
    '/users/logout',
    '/users/logout-all',
  ].some((path) => pathname.endsWith(path));
}

async function handleResponse(response: Response): Promise<Response> {
  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new ApiError(
      response.status,
      error?.message ?? `API request failed: ${response.status}`,
      error?.code,
    );
  }

  return response;
}

export async function apiClient(
  endpoint: string,
  options: RequestInit = {},
) {
  const request = new Request(`${API_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: new Headers({
      'Content-Type': 'application/json',
      ...Object.fromEntries(new Headers(options.headers).entries()),
    }),
  });

  let response = await fetch(request.clone());

  if (
    response.status === 401 &&
    !isAuthenticationEndpoint(endpoint)
  ) {
    const refreshSucceeded = await refreshAccessToken();

    if (refreshSucceeded) {
      response = await fetch(request.clone());
    }
  }

  return handleResponse(response);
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