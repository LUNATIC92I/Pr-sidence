import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { cache } from 'react';
import type { Locale } from '@/lib/i18n/config';
import { renderMarkdown, readingMinutes, plainText } from './markdown';
import {
  albumSchema,
  documentSchema,
  entryFrontmatter,
  presidenceSchema,
  presidentSchema,
  siteSchema,
  type Album,
  type CategorySlug,
  type EntryFrontmatter,
  type OfficialDocument,
} from './schema';

export type Collection = 'actualites' | 'discours' | 'communiques';
export const COLLECTIONS: Collection[] = ['actualites', 'discours', 'communiques'];

export interface Entry extends EntryFrontmatter {
  collection: Collection;
  slug: string;
  /** HTML déjà assaini (markdown-it, HTML brut désactivé). */
  html: string;
  html_ar?: string;
  text: string;
  minutes: number;
}

/** Répertoire de contenu : `content/` par défaut ; `CONTENT_DIR` permet des jeux de test isolés. */
const ROOT = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.CONTENT_DIR || 'content');
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function readJson(rel: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

function listFiles(dir: string, ext: string): string[] {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((f) => f.endsWith(ext) && !f.startsWith('_'));
}

function fail(file: string, err: unknown): never {
  throw new Error(`Contenu invalide dans ${file} : ${err instanceof Error ? err.message : String(err)}`);
}

const loadCollection = cache((collection: Collection): Entry[] => {
  const files = listFiles(collection, '.md').filter((f) => !f.endsWith('.ar.md'));
  const entries = files.map((file) => {
    const slug = file.replace(/\.md$/, '');
    if (!SLUG_RE.test(slug)) fail(file, 'nom de fichier non conforme (slug)');
    const raw = fs.readFileSync(path.join(ROOT, collection, file), 'utf8');
    const { data, content } = matter(raw);
    const parsed = entryFrontmatter.safeParse(data);
    if (!parsed.success) fail(`${collection}/${file}`, parsed.error.message);
    const arFile = path.join(ROOT, collection, `${slug}.ar.md`);
    const html_ar = fs.existsSync(arFile) ? renderMarkdown(matter(fs.readFileSync(arFile, 'utf8')).content) : undefined;
    const text = plainText(content);
    return {
      ...parsed.data,
      collection,
      slug,
      html: renderMarkdown(content),
      html_ar,
      text,
      minutes: readingMinutes(text),
    } satisfies Entry;
  });
  return entries.sort((a, b) => b.date.localeCompare(a.date));
});

export function getEntries(collection: Collection, opts: { category?: CategorySlug; categories?: CategorySlug[] } = {}) {
  let list = loadCollection(collection);
  if (opts.category) list = list.filter((e) => e.category === opts.category);
  if (opts.categories) list = list.filter((e) => e.category && opts.categories!.includes(e.category));
  return list;
}

export function getAllEntries(): Entry[] {
  return COLLECTIONS.flatMap((c) => loadCollection(c)).sort((a, b) => b.date.localeCompare(a.date));
}

export function getEntry(collection: Collection, slug: string): Entry | undefined {
  if (!SLUG_RE.test(slug)) return undefined;
  return loadCollection(collection).find((e) => e.slug === slug);
}

export function getFeatured(limit = 4): Entry[] {
  return getAllEntries().filter((e) => e.featured).slice(0, limit);
}

export function getRelated(entry: Entry, limit = 3): Entry[] {
  const same = loadCollection(entry.collection).filter((e) => e.slug !== entry.slug);
  const byCat = same.filter((e) => entry.category && e.category === entry.category);
  return [...byCat, ...same.filter((e) => !byCat.includes(e))].slice(0, limit);
}

export const getAlbums = cache((): Album[] =>
  listFiles('galerie', '.json')
    .map((file) => {
      const parsed = albumSchema.safeParse(readJson(path.join('galerie', file)));
      if (!parsed.success) fail(`galerie/${file}`, parsed.error.message);
      if (`${parsed.data.slug}.json` !== file) fail(`galerie/${file}`, 'le nom du fichier doit correspondre au slug');
      return parsed.data;
    })
    .sort((a, b) => b.date.localeCompare(a.date)),
);

export function getAlbum(slug: string) {
  return getAlbums().find((a) => a.slug === slug);
}

export const getDocuments = cache((): OfficialDocument[] => {
  const file = 'documents.json';
  if (!fs.existsSync(path.join(ROOT, file))) return [];
  const parsed = documentSchema.array().safeParse(readJson(file));
  if (!parsed.success) fail(file, parsed.error.message);
  return parsed.data.sort((a, b) => b.date.localeCompare(a.date));
});

export const getSite = cache(() => {
  const parsed = siteSchema.safeParse(readJson('site.json'));
  if (!parsed.success) fail('site.json', parsed.error.message);
  return parsed.data;
});

export const getPresident = cache(() => {
  const parsed = presidentSchema.safeParse(readJson('president.json'));
  if (!parsed.success) fail('president.json', parsed.error.message);
  const p = parsed.data;
  return {
    ...p,
    biographyHtml: {
      fr: p.biography.fr ? renderMarkdown(p.biography.fr) : null,
      ar: p.biography.ar ? renderMarkdown(p.biography.ar) : null,
    },
  };
});

export const getPresidence = cache(() => {
  const parsed = presidenceSchema.safeParse(readJson('presidence.json'));
  if (!parsed.success) fail('presidence.json', parsed.error.message);
  const p = parsed.data;
  return {
    ...p,
    presentationHtml: {
      fr: p.presentation.fr ? renderMarkdown(p.presentation.fr) : null,
      ar: p.presentation.ar ? renderMarkdown(p.presentation.ar) : null,
    },
  };
});

/* ---------- Accès localisés ---------- */

type Localizable = 'title' | 'summary' | 'description' | 'place';
export function t<T extends object>(obj: T, key: Localizable, locale: Locale): string {
  const o = obj as Record<string, unknown>;
  const ar = o[`${key}_ar`];
  if (locale === 'ar' && typeof ar === 'string' && ar) return ar;
  return String(o[key] ?? '');
}

/** Attributs lang/dir d'un champ affiché en français faute de traduction arabe. */
export function fieldLang<T extends object>(obj: T, key: Localizable, locale: Locale): { lang?: 'fr'; dir?: 'ltr' } {
  if (locale !== 'ar') return {};
  const ar = (obj as Record<string, unknown>)[`${key}_ar`];
  return typeof ar === 'string' && ar ? {} : { lang: 'fr', dir: 'ltr' };
}

/** Vrai si un contenu n'existe qu'en français alors que la page est en arabe. */
export function isFallback(entry: { title_ar?: string }, locale: Locale) {
  return locale === 'ar' && !entry.title_ar;
}

/* ---------- Archives ---------- */

export function getArchiveYears(): { year: number; count: number }[] {
  const map = new Map<number, number>();
  for (const e of getAllEntries()) {
    const y = new Date(e.date).getUTCFullYear();
    map.set(y, (map.get(y) ?? 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[0] - a[0]).map(([year, count]) => ({ year, count }));
}

export function entryHref(locale: Locale, e: Pick<Entry, 'collection' | 'slug'>) {
  return `/${locale}/${e.collection}/${e.slug}`;
}
