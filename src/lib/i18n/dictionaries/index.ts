import 'server-only';
import type { Locale } from '../config';
import fr, { type Dictionary } from './fr';
import ar from './ar';

const dictionaries: Record<Locale, Dictionary> = { fr, ar };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
export type { Dictionary };
