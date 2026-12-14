import fs from 'node:fs';
import path from 'node:path';
import { CATEGORY_SLUGS } from './content/schema';

/**
 * Vérification légère, exécutée dans le Proxy, de l'existence d'une page AVANT le rendu :
 * permet de renvoyer un vrai statut HTTP 404 (le rendu en streaming commence toujours par 200).
 */
const STATIC = new Set([
  '', 'president', 'presidence', 'presidence/organisation', 'actualites', 'discours', 'communiques',
  'activites-presidentielles', 'deplacements-officiels', 'cooperation-internationale', 'conseil-des-ministres',
  'galerie', 'documents', 'archives', 'recherche', 'contact', 'mentions-legales', 'confidentialite', 'accessibilite', 'plan-du-site',
]);
/** Catégories disposant d'une rubrique dédiée (redirection permanente). */
export const CATEGORY_REDIRECTS: Record<string, string> = {
  'deplacements-officiels': 'deplacements-officiels',
  'conseil-des-ministres': 'conseil-des-ministres',
  'cooperation-internationale': 'cooperation-internationale',
};
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function contentFile(...parts: string[]) {
  const root = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.CONTENT_DIR || 'content');
  return fs.existsSync(path.join(root, ...parts));
}

export type RouteCheck = { ok: true } | { ok: false } | { redirect: string };

/** `rest` = chemin sans la langue ni les barres de début/fin, ex. "actualites/mon-article". */
export function checkRoute(rest: string): RouteCheck {
  if (STATIC.has(rest)) return { ok: true };
  const parts = rest.split('/');
  if (parts.some((p) => p === '' || p === '.' || p === '..')) return { ok: false };
  const [section, a, b] = parts;
  if (parts.length === 2 && ['actualites', 'discours', 'communiques'].includes(section)) {
    return { ok: SLUG.test(a) && contentFile(section, `${a}.md`) };
  }
  if (parts.length === 3 && section === 'actualites' && a === 'categorie') {
    if (CATEGORY_REDIRECTS[b]) return { redirect: CATEGORY_REDIRECTS[b] };
    return { ok: (CATEGORY_SLUGS as readonly string[]).includes(b) };
  }
  if (parts.length === 2 && section === 'galerie') return { ok: SLUG.test(a) && contentFile('galerie', `${a}.json`) };
  return { ok: false };
}
