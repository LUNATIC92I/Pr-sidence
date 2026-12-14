import type { Metadata } from 'next';
import { resolveLocale } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { ThemePage } from '@/components/content/ThemePage';

export async function generateMetadata({ params }: PageProps<'/[lang]/deplacements-officiels'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.themes['deplacements-officiels'].title, description: d.themes['deplacements-officiels'].lead, path: '/deplacements-officiels' });
}

export default async function Page({ params, searchParams }: PageProps<'/[lang]/deplacements-officiels'>) {
  const { lang, d } = await resolveLocale(params);
  const sp = await searchParams;
  return <ThemePage theme="deplacements-officiels" lang={lang} d={d} rawPage={sp.page} rawCat={sp.categorie} />;
}
