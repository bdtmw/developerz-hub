import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/temp') || pathname.startsWith('/admin')) {
    response.headers.set('x-bare-layout', '1');
  }
  return response;
}

export const config = { matcher: ['/temp', '/temp/', '/admin', '/admin/:path*'] };
