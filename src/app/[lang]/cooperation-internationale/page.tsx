import type { Metadata } from 'next';
import { resolveLocale } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { ThemePage } from '@/components/content/ThemePage';

export async function generateMetadata({ params }: PageProps<'/[lang]/cooperation-internationale'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.themes['cooperation-internationale'].title, description: d.themes['cooperation-internationale'].lead, path: '/cooperation-internationale' });
}

export default async function Page({ params, searchParams }: PageProps<'/[lang]/cooperation-internationale'>) {
  const { lang, d } = await resolveLocale(params);
  const sp = await searchParams;
  return <ThemePage theme="cooperation-internationale" lang={lang} d={d} rawPage={sp.page} rawCat={sp.categorie} />;
}
