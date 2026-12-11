import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const hasSession = request.cookies.has('access_token');

  if (hasSession) {
    const requestHeaders = new Headers(request.headers);

    requestHeaders.set('x-rst-path', `${pathname}${search}`);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  const refreshUrl = new URL('/users/refresh', request.url);

  refreshUrl.searchParams.set('returnUrl', `${pathname}${search}`);

  return NextResponse.redirect(refreshUrl);
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/dashboard/:path*',
    '/lessons/:path*',
    '/tutorials/:path*',
    '/shop/:path*',
    '/profile/:path*',
  ],
};