import { z } from 'zod';

export const CATEGORY_SLUGS = [
  'audiences',
  'deplacements-officiels',
  'conseil-des-ministres',
  'inaugurations',
  'ceremonies',
  'cooperation-internationale',
  'decisions',
  'activites',
  'evenements-nationaux',
  'rencontres-internationales',
] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const GALLERY_CATEGORIES = [
  'audiences',
  'deplacements-officiels',
  'ceremonies',
  'rencontres-internationales',
  'evenements-nationaux',
] as const satisfies readonly CategorySlug[];

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug invalide (a-z, 0-9, tirets)');
const isoDate = z.union([z.string(), z.date()]).transform((v, ctx) => {
  const d = v instanceof Date ? v : new Date(v);
  if (Number.isNaN(d.getTime())) {
    ctx.addIssue({ code: 'custom', message: 'date invalide' });
    return z.NEVER;
  }
  return d.toISOString();
});
/** Chemin local (/media/…, /documents/…) uniquement : aucune ressource tierce non maîtrisée. */
const localPath = z.string().regex(/^\/(media|documents|brand)\/[A-Za-z0-9._\-/]+$/, 'chemin local attendu');
const httpsUrl = z.string().url().refine((u) => u.startsWith('https://'), 'URL https attendue');

export const imageSchema = z.object({
  src: localPath,
  alt: z.string().min(3),
  alt_ar: z.string().optional(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  credit: z.string().optional(),
  caption: z.string().optional(),
  caption_ar: z.string().optional(),
});
export type ContentImage = z.infer<typeof imageSchema>;

/** En-tête commun aux actualités, discours et communiqués (front-matter Markdown). */
export const entryFrontmatter = z.object({
  title: z.string().min(3),
  title_ar: z.string().optional(),
  date: isoDate,
  updated: isoDate.optional(),
  summary: z.string().min(10),
  summary_ar: z.string().optional(),
  category: z.enum(CATEGORY_SLUGS).optional(),
  featured: z.boolean().default(false),
  image: imageSchema.optional(),
  pdf: localPath.optional(),
  place: z.string().optional(),
  place_ar: z.string().optional(),
  reference: z.string().optional(),
  /** URL de la publication d'origine (traçabilité de l'authenticité). */
  source: httpsUrl.optional(),
});
export type EntryFrontmatter = z.infer<typeof entryFrontmatter>;

export const albumSchema = z.object({
  slug,
  title: z.string().min(3),
  title_ar: z.string().optional(),
  date: isoDate,
  category: z.enum(GALLERY_CATEGORIES),
  description: z.string().optional(),
  description_ar: z.string().optional(),
  source: httpsUrl.optional(),
  photos: z.array(imageSchema).min(1),
});
export type Album = z.infer<typeof albumSchema>;

export const documentSchema = z.object({
  slug,
  title: z.string().min(3),
  title_ar: z.string().optional(),
  date: isoDate,
  kind: z.enum(['decret', 'ordonnance', 'rapport', 'publication', 'discours', 'communique', 'autre']),
  summary: z.string().optional(),
  summary_ar: z.string().optional(),
  file: localPath.refine((p) => p.toLowerCase().endsWith('.pdf'), 'PDF attendu'),
  sizeKb: z.number().int().positive().optional(),
  pages: z.number().int().positive().optional(),
  source: httpsUrl.optional(),
});
export type OfficialDocument = z.infer<typeof documentSchema>;

const localized = z.object({ fr: z.string().nullable(), ar: z.string().nullable() });

export const siteSchema = z.object({
  sourceSite: httpsUrl,
  siteUrl: httpsUrl,
  logo: z.object({ src: localPath, alt: z.string(), width: z.number(), height: z.number() }).nullable(),
  hero: imageSchema.nullable(),
  contact: z.object({
    address: localized,
    phone: z.string().nullable(),
    email: z.string().email().nullable(),
    postalBox: z.string().nullable(),
  }),
  socials: z.array(
    z.object({
      network: z.enum(['facebook', 'x', 'youtube', 'instagram', 'linkedin', 'tiktok']),
      label: z.string(),
      url: httpsUrl.nullable(),
    }),
  ),
  institutions: z.array(z.object({ fr: z.string(), ar: z.string(), url: httpsUrl.nullable() })),
  /** Statistiques officielles VÉRIFIÉES uniquement (avec source). Liste vide = section masquée. */
  officialFigures: z.array(
    z.object({ value: z.number(), suffix: z.string().optional(), fr: z.string(), ar: z.string(), source: z.string().min(3) }),
  ),
});
export type SiteConfig = z.infer<typeof siteSchema>;

export const presidentSchema = z.object({
  name: z.string(),
  name_ar: z.string(),
  portrait: imageSchema.nullable(),
  secondaryPortrait: imageSchema.nullable(),
  biography: localized,
  intro: localized,
  milestones: z.array(
    z.object({ date: z.string(), fr: z.string(), ar: z.string(), verified: z.boolean(), source: z.string().optional() }),
  ),
  responsibilities: z.object({ verified: z.boolean(), fr: z.array(z.string()), ar: z.array(z.string()) }),
});
export type President = z.infer<typeof presidentSchema>;

export const presidenceSchema = z.object({
  presentation: localized,
  mission: localized,
  organisation: z.array(
    z.object({ fr: z.string(), ar: z.string(), description_fr: z.string().nullable(), description_ar: z.string().nullable() }),
  ),
});
export type Presidence = z.infer<typeof presidenceSchema>;
