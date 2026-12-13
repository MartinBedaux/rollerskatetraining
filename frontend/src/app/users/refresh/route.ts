import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PUBLIC_ORIGIN = process.env.PUBLIC_ORIGIN;


function isSameOriginRequest(request: NextRequest): boolean {
  const expectedOrigin = PUBLIC_ORIGIN;
  const fetchSite = request.headers.get('sec-fetch-site');
  const fetchMode = request.headers.get('sec-fetch-mode');
  const fetchDest = request.headers.get('sec-fetch-dest');
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');

  if (fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return false;
  }

  if (fetchSite === 'none') {
    if (fetchMode !== 'navigate' || fetchDest !== 'document') {
      return false;
    }
  }

  if (origin) {
    return origin === expectedOrigin;
  }

  if (referer) {
    try {
      return new URL(referer).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  return fetchSite === 'none' || fetchSite === 'same-origin';
}


export async function GET(request: NextRequest) {
  console.info('[AUTH_REFRESH] route_started', {
    origin: request.headers.get('origin'),
    requestOrigin: request.nextUrl.origin,
    fetchSite: request.headers.get('sec-fetch-site'),
    hasRefreshCookie: Boolean(
      request.cookies.get('refresh_token')?.value,
    ),
    hasApiUrl: Boolean(API_URL),
    hasPublicOrigin: Boolean(PUBLIC_ORIGIN),
  });

  if (!isSameOriginRequest(request)) {
    console.warn('[AUTH_REFRESH] frontend_origin_rejected');
    return new NextResponse(null, { status: 403 });
  }

  console.info('[AUTH_REFRESH] frontend_origin_accepted');

  const refreshToken = request.cookies.get('refresh_token')?.value;

  const returnUrl = request.nextUrl.searchParams.get('returnUrl') || '/';

  let destination = '/';

  try {
    const targetUrl = new URL(returnUrl, PUBLIC_ORIGIN);

    const isValidReturnUrl =
      returnUrl.startsWith('/') &&
      !returnUrl.startsWith('//') &&
      !returnUrl.includes('\\') &&
      targetUrl.origin === new URL(PUBLIC_ORIGIN!).origin &&
      !targetUrl.pathname.startsWith('/users/refresh');

    if (isValidReturnUrl) {
      destination = `${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`;
    }
  } catch {
    destination = '/';
  }

  const loginUrl = new URL('/login', PUBLIC_ORIGIN);
  loginUrl.searchParams.set('returnUrl', destination);

  if (!refreshToken || !API_URL) {
    console.warn('[AUTH_REFRESH] missing_prerequisite', {
      hasRefreshCookie: Boolean(refreshToken),
      hasApiUrl: Boolean(API_URL),
    });

    return NextResponse.redirect(loginUrl);
  }

  try {
    const response = await fetch(`${API_URL}/users/refresh`, {
      method: 'POST',
      headers: {
        Cookie: `refresh_token=${refreshToken}`,
        Origin: new URL(PUBLIC_ORIGIN!).origin,
      },
      cache: 'no-store',
    });

    console.info('[AUTH_REFRESH] backend_response', {
      status: response.status,
      ok: response.ok,
      setCookieCount: response.headers.getSetCookie().length,
    });

    if (!response.ok) {
      console.warn('[AUTH_REFRESH] backend_rejected_refresh', {
        status: response.status,
      });

      return NextResponse.redirect(loginUrl);
    }

    const redirectResponse = NextResponse.redirect(
      new URL(destination, PUBLIC_ORIGIN),
    );

    for (const cookie of response.headers.getSetCookie()) {
      redirectResponse.headers.append('Set-Cookie', cookie);
    }

    return redirectResponse;
  } catch (error){
    console.error('[AUTH_REFRESH] backend_fetch_error', {
      errorName: error instanceof Error ? error.name : 'UnknownError',
    });

    return NextResponse.redirect(loginUrl);
  }
}