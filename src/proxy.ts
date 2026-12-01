import { type NextRequest, NextResponse } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';
import { buildUriWithNext } from '@karasu-lab/utils/uri';
import { getServerConfig } from '@/config/server';

/**
 * Returns the origin the client used to reach this app. The dev server reports its own
 * `localhost` origin in `request.url` when requests arrive through a tunnel or reverse proxy,
 * so the forwarded host and protocol headers take precedence.
 */
function getPublicOrigin(request: NextRequest): string {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!host) return request.nextUrl.origin;
  const protocol = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() ?? request.nextUrl.protocol.replace(':', '');
  return `${protocol}://${host}`;
}

/**
 * Next.js 16 proxy (formerly middleware).
 *
 * A request counts as authenticated if the better-auth session cookie is
 * present, checked via `getSessionCookie()` with the same cookie prefix
 * (`APP_ENV`) that api-auth names its session cookies with, accounting for
 * the `__Secure-` prefix under HTTPS.
 *
 * Cookie verification (signature + expiry) is intentionally skipped here. Full
 * verification is performed inside each protected API route and server
 * component as needed.
 */
export function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;

  if (pathname === '/.well-known/assetlinks.json') {
    return NextResponse.rewrite(new URL(pathname, getServerConfig().auth.apiUrl));
  }

  if (pathname === '/.well-known/oauth-authorization-server' || pathname === '/.well-known/openid-configuration') {
    return NextResponse.rewrite(new URL(`/api/auth${pathname}`, getServerConfig().auth.apiUrl));
  }

  const { url: authUrl, appEnv } = getServerConfig().auth;
  const hasSession = Boolean(getSessionCookie(request, { cookiePrefix: appEnv }));
  const publicOrigin = getPublicOrigin(request);

  if (hasSession && pathname === '/') {
    return NextResponse.redirect(new URL('/settings', publicOrigin));
  }

  if (!hasSession && (pathname === '/' || pathname.startsWith('/settings'))) {
    const target = pathname === '/' ? new URL('/settings', publicOrigin) : new URL(`${pathname}${search}`, publicOrigin);
    const signIn = buildUriWithNext(new URL('/sign-in', authUrl).toString(), target.toString());
    return NextResponse.redirect(signIn);
  }

  return NextResponse.next();
}

/** Apply this middleware to all non-static routes. */
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
