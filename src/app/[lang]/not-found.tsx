import Link from 'next/link';
import { headers } from 'next/headers';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { isLocale, defaultLocale } from '@/lib/i18n/config';
import { NotFoundView } from '@/components/ui/NotFoundView';

export default async function NotFound() {
  // La langue est déduite de l'URL demandée (transmise par le proxy).
  const path = (await headers()).get('x-pathname') ?? '';
  const seg = path.split('/')[1] ?? '';
  const lang = isLocale(seg) ? seg : defaultLocale;
  return <NotFoundView d={getDictionary(lang)} lang={lang} LinkComp={Link} />;
}
