import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const hasSession = request.cookies.has('access_token');

  if (hasSession) {
    return NextResponse.next();
  }

  const loginUrl = new URL('/login', request.url);

  loginUrl.searchParams.set(
    'returnUrl',
    `${pathname}${search}`,
  );

  return NextResponse.redirect(loginUrl);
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