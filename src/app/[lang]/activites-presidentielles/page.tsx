import type { Metadata } from 'next';
import { resolveLocale } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { ThemePage } from '@/components/content/ThemePage';

export async function generateMetadata({ params }: PageProps<'/[lang]/activites-presidentielles'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.themes['activites-presidentielles'].title, description: d.themes['activites-presidentielles'].lead, path: '/activites-presidentielles' });
}

export default async function Page({ params, searchParams }: PageProps<'/[lang]/activites-presidentielles'>) {
  const { lang, d } = await resolveLocale(params);
  const sp = await searchParams;
  return <ThemePage theme="activites-presidentielles" lang={lang} d={d} rawPage={sp.page} rawCat={sp.categorie} />;
}
