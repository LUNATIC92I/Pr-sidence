import 'server-only';
import type { Locale } from './i18n/config';
import { getDictionary } from './i18n/dictionaries';
import { getAlbums, getAllEntries, getDocuments, entryHref, t } from './content';
import { staticPages } from './routes';

export type SearchType = 'actualite' | 'discours' | 'communique' | 'document' | 'page' | 'album';
export interface SearchResult {
  type: SearchType;
  title: string;
  excerpt: string;
  href: string;
  date?: string;
  score: number;
}

const TYPE_OF = { actualites: 'actualite', discours: 'discours', communiques: 'communique' } as const;

/** Normalisation insensible à la casse, aux accents latins et aux diacritiques arabes. */
export function normalize(s: string) {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[إأآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function score(terms: string[], title: string, body: string) {
  const nt = normalize(title);
  const nb = normalize(body);
  let s = 0;
  for (const term of terms) {
    const inTitle = nt.includes(term);
    const inBody = nb.includes(term);
    if (!inTitle && !inBody) return 0; // tous les termes doivent être présents
    if (inTitle) s += 5;
    if (inBody) s += 1 + Math.min(4, nb.split(term).length - 1) * 0.25;
  }
  return s;
}

function excerptAround(text: string, terms: string[], len = 200) {
  const n = normalize(text);
  const idx = terms.map((t) => n.indexOf(t)).filter((i) => i >= 0).sort((a, b) => a - b)[0] ?? 0;
  const start = Math.max(0, idx - 60);
  const slice = text.slice(start, start + len).trim();
  return (start > 0 ? '… ' : '') + slice + (start + len < text.length ? ' …' : '');
}

export function search(query: string, locale: Locale, type?: SearchType): SearchResult[] {
  const q = normalize(query).slice(0, 120);
  if (q.length < 2) return [];
  const terms = [...new Set(q.split(' ').filter((w) => w.length >= 2))].slice(0, 8);
  if (!terms.length) return [];
  const d = getDictionary(locale);
  const results: SearchResult[] = [];

  for (const e of getAllEntries()) {
    const title = t(e, 'title', locale);
    const summary = t(e, 'summary', locale);
    const s = score(terms, title, `${summary} ${e.text}`);
    if (s) results.push({ type: TYPE_OF[e.collection], title, excerpt: summary, href: entryHref(locale, e), date: e.date, score: s });
  }
  for (const doc of getDocuments()) {
    const title = t(doc, 'title', locale);
    const summary = t(doc, 'summary', locale);
    const s = score(terms, title, summary);
    if (s) results.push({ type: 'document', title, excerpt: summary, href: doc.file, date: doc.date, score: s });
  }
  for (const a of getAlbums()) {
    const title = t(a, 'title', locale);
    const desc = t(a, 'description', locale);
    const s = score(terms, title, `${desc} ${a.photos.map((p) => p.caption ?? p.alt).join(' ')}`);
    if (s) results.push({ type: 'album', title, excerpt: desc, href: `/${locale}/galerie/${a.slug}`, date: a.date, score: s });
  }
  for (const p of staticPages(locale, d)) {
    const s = score(terms, p.label, '');
    if (s) results.push({ type: 'page', title: p.label, excerpt: '', href: p.href, score: s + 2 });
  }

  return results
    .filter((r) => !type || r.type === type)
    .sort((a, b) => b.score - a.score || (b.date ?? '').localeCompare(a.date ?? ''))
    .map((r) => ({ ...r, excerpt: r.excerpt ? excerptAround(r.excerpt, terms) : '' }));
}
