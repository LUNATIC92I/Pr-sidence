import type { Locale } from './i18n/config';
import type { Dictionary } from './i18n/dictionaries/fr';
import type { CategorySlug } from './content/schema';

export interface NavItem {
  label: string;
  href: string;
  description?: string;
  children?: NavItem[];
}

/** Rubriques thématiques dédiées : chacune agrège une ou plusieurs catégories d'actualités. */
export const THEMES = {
  'activites-presidentielles': ['activites', 'audiences', 'inaugurations', 'ceremonies', 'evenements-nationaux', 'decisions'],
  'deplacements-officiels': ['deplacements-officiels'],
  'cooperation-internationale': ['cooperation-internationale', 'rencontres-internationales'],
  'conseil-des-ministres': ['conseil-des-ministres'],
} as const satisfies Record<string, readonly CategorySlug[]>;
export type ThemeSlug = keyof typeof THEMES;

export function categoryHref(locale: Locale, category: CategorySlug) {
  if (category === 'deplacements-officiels') return `/${locale}/deplacements-officiels`;
  if (category === 'conseil-des-ministres') return `/${locale}/conseil-des-ministres`;
  if (category === 'cooperation-internationale') return `/${locale}/cooperation-internationale`;
  return `/${locale}/actualites/categorie/${category}`;
}

export function mainNav(locale: Locale, d: Dictionary): NavItem[] {
  const l = `/${locale}`;
  return [
    { label: d.nav.president, href: `${l}/president` },
    {
      label: d.nav.presidency,
      href: `${l}/presidence`,
      children: [
        { label: d.nav.presentation, href: `${l}/presidence` },
        { label: d.nav.organisation, href: `${l}/presidence/organisation` },
        { label: d.nav.biography, href: `${l}/president` },
      ],
    },
    {
      label: d.nav.news,
      href: `${l}/actualites`,
      children: [
        { label: d.nav.allNews, href: `${l}/actualites` },
        { label: d.nav.activities, href: `${l}/activites-presidentielles` },
        { label: d.nav.travels, href: `${l}/deplacements-officiels` },
        { label: d.nav.cooperation, href: `${l}/cooperation-internationale` },
        { label: d.nav.council, href: `${l}/conseil-des-ministres` },
        { label: d.nav.archives, href: `${l}/archives` },
      ],
    },
    { label: d.nav.speeches, href: `${l}/discours` },
    {
      label: d.nav.media,
      href: `${l}/galerie`,
      children: [
        { label: d.nav.gallery, href: `${l}/galerie` },
        { label: d.nav.documents, href: `${l}/documents` },
      ],
    },
    { label: d.nav.contact, href: `${l}/contact` },
  ];
}

/** Toutes les pages statiques (plan du site, sitemap.xml, recherche). */
export function staticPages(locale: Locale, d: Dictionary) {
  const l = `/${locale}`;
  return [
    { href: `${l}`, label: d.nav.home },
    { href: `${l}/president`, label: d.nav.biography },
    { href: `${l}/presidence`, label: d.nav.presentation },
    { href: `${l}/presidence/organisation`, label: d.nav.organisation },
    { href: `${l}/actualites`, label: d.nav.news },
    { href: `${l}/activites-presidentielles`, label: d.nav.activities },
    { href: `${l}/deplacements-officiels`, label: d.nav.travels },
    { href: `${l}/cooperation-internationale`, label: d.nav.cooperation },
    { href: `${l}/conseil-des-ministres`, label: d.nav.council },
    { href: `${l}/discours`, label: d.nav.speechesLong },
    { href: `${l}/communiques`, label: d.nav.communiquesLong },
    { href: `${l}/galerie`, label: d.nav.gallery },
    { href: `${l}/documents`, label: d.nav.documents },
    { href: `${l}/archives`, label: d.nav.archives },
    { href: `${l}/recherche`, label: d.nav.search },
    { href: `${l}/contact`, label: d.nav.contact },
    { href: `${l}/mentions-legales`, label: d.nav.legal },
    { href: `${l}/confidentialite`, label: d.nav.privacy },
    { href: `${l}/accessibilite`, label: d.nav.accessibility },
    { href: `${l}/plan-du-site`, label: d.nav.sitemap },
  ];
}
