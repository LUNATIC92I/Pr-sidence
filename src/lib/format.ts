import { localeRegistry, type Locale } from './i18n/config';

export function formatDate(iso: string, locale: Locale, style: 'long' | 'short' = 'long') {
  const d = new Date(iso);
  return new Intl.DateTimeFormat(localeRegistry[locale].intl, {
    day: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
    timeZone: 'Africa/Ndjamena',
  }).format(d);
}

export function formatToday(locale: Locale, now = new Date()) {
  return new Intl.DateTimeFormat(localeRegistry[locale].intl, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Ndjamena',
  }).format(now);
}

export function formatNumber(n: number, locale: Locale) {
  return new Intl.NumberFormat(localeRegistry[locale].intl).format(n);
}

export function clampPage(raw: string | string[] | undefined, total: number) {
  const n = Number.parseInt(Array.isArray(raw) ? raw[0] : raw ?? '1', 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, Math.max(1, total));
}
