import 'server-only';
import type { Metadata } from 'next';
import { locales, localeRegistry, type Locale } from './i18n/config';
import { getDictionary } from './i18n/dictionaries';
import { getSite } from './content';

export function siteUrl() {
  return (process.env.SITE_URL || getSite().siteUrl).replace(/\/$/, '');
}

/** Chemin sans préfixe de langue, ex. "/actualites/mon-article". */
export function buildMetadata(
  locale: Locale,
  opts: { title?: string; description?: string; path: string; image?: { src: string; alt: string; width: number; height: number }; type?: 'website' | 'article'; publishedTime?: string; noindex?: boolean },
): Metadata {
  const d = getDictionary(locale);
  const base = siteUrl();
  const languages: Record<string, string> = {};
  for (const l of locales) languages[localeRegistry[l].htmlLang] = `${base}/${l}${opts.path}`;
  languages['x-default'] = `${base}/fr${opts.path}`;
  const description = opts.description || d.meta.description;
  const title = opts.title ?? d.meta.siteName;
  return {
    metadataBase: new URL(base),
    title: opts.title ? `${opts.title} — ${d.meta.siteShort}` : d.meta.siteName,
    description,
    alternates: { canonical: `${base}/${locale}${opts.path}`, languages },
    openGraph: {
      type: opts.type ?? 'website',
      siteName: d.meta.siteName,
      locale: localeRegistry[locale].htmlLang.replace('-', '_'),
      title,
      description,
      url: `${base}/${locale}${opts.path}`,
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
      ...(opts.image ? { images: [{ url: opts.image.src, alt: opts.image.alt, width: opts.image.width, height: opts.image.height }] } : {}),
    },
    twitter: { card: opts.image ? 'summary_large_image' : 'summary', title, description },
    robots: opts.noindex ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export function organizationLd(locale: Locale) {
  const d = getDictionary(locale);
  const site = getSite();
  const base = siteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'GovernmentOrganization',
    '@id': `${base}/#organisation`,
    name: d.meta.siteName,
    alternateName: locale === 'fr' ? 'رئاسة جمهورية تشاد' : 'Présidence de la République du Tchad',
    url: `${base}/${locale}`,
    ...(site.logo ? { logo: `${base}${site.logo.src}` } : {}),
    address: { '@type': 'PostalAddress', addressLocality: "N'Djamena", addressCountry: 'TD' },
    areaServed: { '@type': 'Country', name: d.state.republic },
    sameAs: site.socials.map((s) => s.url).filter(Boolean),
  };
}

export function websiteLd(locale: Locale) {
  const d = getDictionary(locale);
  const base = siteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name: d.meta.siteName,
    url: `${base}/${locale}`,
    inLanguage: localeRegistry[locale].htmlLang,
    publisher: { '@id': `${base}/#organisation` },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${base}/${locale}/recherche?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbLd(items: { label: string; href: string }[]) {
  const base = siteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.label, item: `${base}${it.href}` })),
  };
}
