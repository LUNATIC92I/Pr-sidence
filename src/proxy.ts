import { NextResponse, type NextRequest } from 'next/server';
import { locales, defaultLocale } from '@/lib/i18n/config';
import { checkRoute } from '@/lib/route-check';

function negotiate(req: NextRequest) {
  const cookie = req.cookies.get('lang')?.value;
  if (cookie && (locales as string[]).includes(cookie)) return cookie;
  const header = req.headers.get('accept-language') ?? '';
  const prefs = header
    .split(',')
    .map((p) => {
      const [tag, q] = p.trim().split(';q=');
      return { tag: tag.toLowerCase().split('-')[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return prefs.find((p) => (locales as string[]).includes(p.tag))?.tag ?? defaultLocale;
}

function csp(nonce: string, https: boolean) {
  const dev = process.env.NODE_ENV !== 'production';
  return [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? ` 'unsafe-eval'` : ''}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob:`,
    `font-src 'self' data:`,
    `connect-src 'self'${dev ? ' ws: wss:' : ''}`,
    `media-src 'self'`,
    `frame-src 'self'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `frame-ancestors 'none'`,
    `manifest-src 'self'`,
    ...(https ? ['upgrade-insecure-requests'] : []),
  ].join('; ');
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));

  if (!hasLocale) {
    const url = req.nextUrl.clone();
    url.pathname = `/${negotiate(req)}${pathname === '/' ? '' : pathname}`;
    return NextResponse.redirect(url, 307);
  }

  const lang = pathname.split('/')[1];
  const rest = pathname.split('/').slice(2).join('/').replace(/\/+$/, '');
  const check = checkRoute(rest);
  if ('redirect' in check) {
    const url = req.nextUrl.clone();
    url.pathname = `/${lang}/${check.redirect}`;
    url.search = '';
    return NextResponse.redirect(url, 308);
  }

  const nonce = btoa(crypto.randomUUID());
  const https = req.nextUrl.protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https';
  const policy = csp(nonce, https);
  const headers = new Headers(req.headers);
  headers.set('x-nonce', nonce);
  headers.set('x-pathname', pathname);
  headers.set('Content-Security-Policy', policy);
  // Page inexistante : rendu de la page 404 du portail avec un vrai statut 404.
  const res = check.ok
    ? NextResponse.next({ request: { headers } })
    : NextResponse.rewrite(new URL(`/${lang}/page-introuvable`, req.url), { status: 404, request: { headers } });
  res.headers.set('Content-Security-Policy', policy);
  return res;
}

export const config = {
  matcher: [
    {
      source: '/((?!api|_next/static|_next/image|media|documents|brand|favicon.ico|icon|apple-icon|robots.txt|sitemap.xml|manifest.webmanifest|.*\\.[a-zA-Z0-9]{2,5}$).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
