import 'server-only';
import { notFound } from 'next/navigation';
import { isLocale, type Locale } from './i18n/config';
import { getDictionary, type Dictionary } from './i18n/dictionaries';

export async function resolveLocale(params: Promise<{ lang: string }>): Promise<{ lang: Locale; d: Dictionary }> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return { lang, d: getDictionary(lang) };
}

export function home(lang: Locale, d: Dictionary) {
  return { label: d.nav.home, href: `/${lang}` };
}
