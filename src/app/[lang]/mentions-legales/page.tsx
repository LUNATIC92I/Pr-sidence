import type { Metadata } from 'next';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { LegalPage } from '@/components/content/LegalPage';

export async function generateMetadata({ params }: PageProps<'/[lang]/mentions-legales'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.legal, path: '/mentions-legales' });
}

export default async function Page({ params }: PageProps<'/[lang]/mentions-legales'>) {
  const { lang, d } = await resolveLocale(params);
  const pending = <p className="italic">{d.legal.pending}</p>;
  return (
    <LegalPage
      kicker={d.nav.presidency}
      title={d.nav.legal}
      crumbs={[home(lang, d), { label: d.nav.legal, href: `/${lang}/mentions-legales` }]}
      crumbLabel={d.a11y.breadcrumb}
      sections={[
        { title: d.legal.publisherTitle, body: <p>{d.legal.publisher}</p> },
        { title: d.legal.directorTitle, body: pending },
        { title: d.legal.hostingTitle, body: pending },
        { title: d.legal.ipTitle, body: <p>{d.legal.ip}</p> },
        { title: d.legal.liabilityTitle, body: <p>{d.legal.liability}</p> },
      ]}
    />
  );
}
