/**
 * Configuration des langues du portail.
 * Pour activer l'anglais : créer `dictionaries/en.ts` (typé par `Dictionary`),
 * l'enregistrer dans `dictionaries/index.ts`, puis passer `enabled: true` ci-dessous.
 */
export const localeRegistry = {
  fr: { label: 'Français', short: 'FR', dir: 'ltr', htmlLang: 'fr-TD', intl: 'fr-FR', enabled: true },
  ar: { label: 'العربية', short: 'ع', dir: 'rtl', htmlLang: 'ar-TD', intl: 'ar-TD-u-nu-latn', enabled: true },
  en: { label: 'English', short: 'EN', dir: 'ltr', htmlLang: 'en', intl: 'en-GB', enabled: false },
} as const;

export type Locale = 'fr' | 'ar';
export const locales: Locale[] = (Object.keys(localeRegistry) as (keyof typeof localeRegistry)[]).filter(
  (l) => localeRegistry[l].enabled,
) as Locale[];
export const defaultLocale: Locale = 'fr';

export function isLocale(value: string): value is Locale {
  return (locales as string[]).includes(value);
}

export function dirOf(locale: Locale) {
  return localeRegistry[locale].dir;
}
