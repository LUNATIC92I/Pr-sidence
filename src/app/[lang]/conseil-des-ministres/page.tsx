import type { Metadata } from 'next';
import { resolveLocale } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { ThemePage } from '@/components/content/ThemePage';

export async function generateMetadata({ params }: PageProps<'/[lang]/conseil-des-ministres'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.themes['conseil-des-ministres'].title, description: d.themes['conseil-des-ministres'].lead, path: '/conseil-des-ministres' });
}

export default async function Page({ params, searchParams }: PageProps<'/[lang]/conseil-des-ministres'>) {
  const { lang, d } = await resolveLocale(params);
  const sp = await searchParams;
  return <ThemePage theme="conseil-des-ministres" lang={lang} d={d} rawPage={sp.page} rawCat={sp.categorie} />;
}
