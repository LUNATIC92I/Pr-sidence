import type { Metadata } from 'next';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { getEntries, getPresident } from '@/lib/content';
import { PageHero } from '@/components/ui/PageHero';
import { EntryListing } from '@/components/content/EntryListing';

export async function generateMetadata({ params }: PageProps<'/[lang]/discours'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.speechesLong, description: d.pages.speechesLead, path: '/discours' });
}

export default async function SpeechesPage({ params, searchParams }: PageProps<'/[lang]/discours'>) {
  const { lang, d } = await resolveLocale(params);
  const { page } = await searchParams;
  const president = getPresident();
  return (
    <>
      <PageHero
        variant="split"
        kicker={d.home.speechesKicker}
        title={d.nav.speechesLong}
        lead={d.pages.speechesLead}
        crumbs={[home(lang, d), { label: d.nav.speechesLong, href: `/${lang}/discours` }]}
        crumbLabel={d.a11y.breadcrumb}
        aside={
          <figure className="border-s border-gold-500/60 ps-8">
            <span aria-hidden className="block font-display text-8xl leading-[0.6] text-gold-500">“</span>
            <figcaption className="mt-4">
              <p className="font-display text-2xl">{lang === 'ar' ? president.name_ar : president.name}</p>
              <p className="ui mt-1 text-[0.8rem] text-ivory/70">{d.president.role}</p>
            </figcaption>
          </figure>
        }
      />
      <div className="shell py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <EntryListing entries={getEntries('discours')} locale={lang} d={d} rawPage={page} basePath={`/${lang}/discours`} variant="rows" emptyText={d.empty.speeches} />
        </div>
      </div>
    </>
  );
}
