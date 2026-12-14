import type { Metadata } from 'next';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { LegalPage } from '@/components/content/LegalPage';

export async function generateMetadata({ params }: PageProps<'/[lang]/confidentialite'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.privacy, path: '/confidentialite' });
}

export default async function Page({ params }: PageProps<'/[lang]/confidentialite'>) {
  const { lang, d } = await resolveLocale(params);
  return (
    <LegalPage
      kicker={d.nav.presidency}
      title={d.nav.privacy}
      crumbs={[home(lang, d), { label: d.nav.privacy, href: `/${lang}/confidentialite` }]}
      crumbLabel={d.a11y.breadcrumb}
      sections={[
        { title: d.legal.privacyIntroTitle, body: <p>{d.legal.privacyIntro}</p> },
        { title: d.legal.privacyFormTitle, body: <p>{d.legal.privacyForm}</p> },
        { title: d.legal.privacyRightsTitle, body: <p>{d.legal.privacyRights}</p> },
        { title: d.legal.securityTitle, body: <p>{d.legal.security}</p> },
      ]}
    />
  );
}
