import type { Metadata } from 'next';
import Link from 'next/link';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { LegalPage } from '@/components/content/LegalPage';

export async function generateMetadata({ params }: PageProps<'/[lang]/accessibilite'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.accessibility, path: '/accessibilite' });
}

export default async function Page({ params }: PageProps<'/[lang]/accessibilite'>) {
  const { lang, d } = await resolveLocale(params);
  return (
    <LegalPage
      kicker={d.nav.presidency}
      title={d.nav.accessibility}
      crumbs={[home(lang, d), { label: d.nav.accessibility, href: `/${lang}/accessibilite` }]}
      crumbLabel={d.a11y.breadcrumb}
      sections={[
        { title: d.legal.a11yStatusTitle, body: <p>{d.legal.a11yStatus}</p> },
        { title: d.legal.a11yFeedbackTitle, body: <p>{d.legal.a11yFeedback} <Link href={`/${lang}/contact`} className="text-navy-800 underline decoration-gold-500 underline-offset-4">{d.nav.contact}</Link></p> },
      ]}
    />
  );
}
