import type { MetadataRoute } from 'next';
import { locales } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getAlbums, getAllEntries } from '@/lib/content';
import { staticPages } from '@/lib/routes';
import { siteUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const alt = (path: string) => ({ languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`])) });
  const out: MetadataRoute.Sitemap = [];
  for (const l of locales) {
    for (const p of staticPages(l, getDictionary(l))) {
      if (p.href.endsWith('/recherche')) continue;
      out.push({ url: `${base}${p.href}`, changeFrequency: 'weekly', priority: p.href === `/${l}` ? 1 : 0.7, alternates: alt(p.href.slice(l.length + 1)) });
    }
    for (const e of getAllEntries()) {
      const path = `/${e.collection}/${e.slug}`;
      out.push({ url: `${base}/${l}${path}`, lastModified: e.updated ?? e.date, changeFrequency: 'monthly', priority: 0.6, alternates: alt(path) });
    }
    for (const a of getAlbums()) {
      const path = `/galerie/${a.slug}`;
      out.push({ url: `${base}/${l}${path}`, lastModified: a.date, priority: 0.5, alternates: alt(path) });
    }
  }
  return out;
}
