import 'server-only';
import { z } from 'zod';

/** Supprime les caractères de contrôle (hors sauts de ligne) et normalise les espaces. */
const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩]/g, '').trim();

export const contactSchema = z.object({
  name: z.string().transform(clean).pipe(z.string().min(2, 'tooShort').max(120, 'tooLong')),
  email: z.string().transform(clean).pipe(z.string().max(160, 'tooLong').email('invalidEmail')),
  organisation: z.string().transform(clean).pipe(z.string().max(160, 'tooLong')).optional().default(''),
  subject: z.string().transform(clean).pipe(z.string().min(3, 'tooShort').max(160, 'tooLong')),
  message: z.string().transform(clean).pipe(z.string().min(20, 'tooShort').max(5000, 'tooLong')),
  consent: z.literal(true, { message: 'required' }),
  locale: z.enum(['fr', 'ar']).default('fr'),
  /** Champ piège invisible : doit rester vide. */
  website: z.string().max(0).optional().default(''),
  /** Horodatage d'affichage du formulaire (anti-robot : envoi trop rapide refusé). */
  ts: z.number().int().positive(),
});
export type ContactInput = z.infer<typeof contactSchema>;

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

/** Limitation de débit en mémoire (par instance). Pour un déploiement multi-instances, brancher un stockage partagé. */
export function rateLimited(key: string, now = Date.now()) {
  const list = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) {
    hits.set(key, list);
    return true;
  }
  list.push(now);
  hits.set(key, list);
  if (hits.size > 10_000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  return false;
}
