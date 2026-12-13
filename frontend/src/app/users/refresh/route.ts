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
  if (!isSameOriginRequest(request)) {
    return new NextResponse(null, { status: 403 });
  }

  const refreshToken = request.cookies.get('refresh_token')?.value;

  const returnUrl = request.nextUrl.searchParams.get('returnUrl') || '/';

  let destination = '/';

  try {
    const targetUrl = new URL(returnUrl, PUBLIC_ORIGIN);

    const isValidReturnUrl =
      returnUrl.startsWith('/') &&
      !returnUrl.startsWith('//') &&
      !returnUrl.includes('\\') &&
      targetUrl.origin === request.nextUrl.origin &&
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
    return NextResponse.redirect(loginUrl);
  }

  try {
    const response = await fetch(`${API_URL}/users/refresh`, {
      method: 'POST',
      headers: {
        Cookie: `refresh_token=${refreshToken}`,
        Origin: request.nextUrl.origin,
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return NextResponse.redirect(loginUrl);
    }

    const redirectResponse = NextResponse.redirect(
      new URL(destination, PUBLIC_ORIGIN),
    );

    for (const cookie of response.headers.getSetCookie()) {
      redirectResponse.headers.append('Set-Cookie', cookie);
    }

    return redirectResponse;
  } catch {
    return NextResponse.redirect(loginUrl);
  }
}