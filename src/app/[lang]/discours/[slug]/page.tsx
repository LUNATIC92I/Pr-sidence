import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { getEntry, t } from '@/lib/content';
import { ArticleView } from '@/components/content/ArticleView';

export async function generateMetadata({ params }: PageProps<'/[lang]/discours/[slug]'>): Promise<Metadata> {
  const { lang } = await resolveLocale(params);
  const { slug } = await params;
  const e = getEntry('discours', slug);
  if (!e) return {};
  return buildMetadata(lang, {
    title: t(e, 'title', lang),
    description: t(e, 'summary', lang),
    path: `/discours/${e.slug}`,
    type: 'article',
    publishedTime: e.date,
    image: e.image ? { src: e.image.src, alt: e.image.alt, width: e.image.width, height: e.image.height } : undefined,
  });
}

export default async function Page({ params }: PageProps<'/[lang]/discours/[slug]'>) {
  const { lang, d } = await resolveLocale(params);
  const { slug } = await params;
  const e = getEntry('discours', slug);
  if (!e) notFound();
  return (
    <ArticleView
      e={e}
      locale={lang}
      d={d}
      crumbs={[home(lang, d), { label: d.nav.speechesLong, href: `/${lang}/discours` }, { label: t(e, 'title', lang), href: `/${lang}/discours/${e.slug}` }]}
    />
  );
}
