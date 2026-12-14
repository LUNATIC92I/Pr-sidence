import type { Metadata } from 'next';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { getAllEntries, getArchiveYears } from '@/lib/content';
import { PageHero } from '@/components/ui/PageHero';
import { EmptyState } from '@/components/ui/EmptyState';
import { EntryListing } from '@/components/content/EntryListing';
import Link from 'next/link';

export async function generateMetadata({ params }: PageProps<'/[lang]/archives'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.archives, description: d.pages.archivesLead, path: '/archives' });
}

export default async function ArchivesPage({ params, searchParams }: PageProps<'/[lang]/archives'>) {
  const { lang, d } = await resolveLocale(params);
  const sp = await searchParams;
  const years = getArchiveYears();
  const yRaw = Number(Array.isArray(sp.annee) ? sp.annee[0] : sp.annee);
  const year = years.find((y) => y.year === yRaw)?.year ?? years[0]?.year;
  const mRaw = Number(Array.isArray(sp.mois) ? sp.mois[0] : sp.mois);
  const inYear = getAllEntries().filter((e) => new Date(e.date).getUTCFullYear() === year);
  const months = [...new Set(inYear.map((e) => new Date(e.date).getUTCMonth() + 1))].sort((a, b) => b - a);
  const month = months.includes(mRaw) ? mRaw : null;
  const list = month ? inYear.filter((e) => new Date(e.date).getUTCMonth() + 1 === month) : inYear;
  const base = `/${lang}/archives`;
  const pill = (active: boolean) => `ui block px-4 py-2.5 text-[0.88rem] font-bold transition-colors ${active ? 'bg-navy-950 text-ivory' : 'text-navy-950 hover:bg-navy-50'}`;
  return (
    <>
      <PageHero kicker={d.nav.news} title={d.nav.archives} lead={d.pages.archivesLead} crumbs={[home(lang, d), { label: d.nav.archives, href: base }]} crumbLabel={d.a11y.breadcrumb} />
      <div className="shell py-16 md:py-24">
        {years.length === 0 ? (
          <EmptyState title={d.empty.title} text={d.empty.news} />
        ) : (
          <div className="grid gap-12 lg:grid-cols-12">
            <nav aria-label={d.content.year} className="lg:col-span-3">
              <div className="lg:sticky lg:top-28">
                <h2 className="kicker">{d.content.year}</h2>
                <ul className="mt-6 flex flex-wrap gap-1 lg:flex-col">
                  {years.map((y) => (
                    <li key={y.year}>
                      <Link href={`${base}?annee=${y.year}`} aria-current={y.year === year ? 'page' : undefined} className={`${pill(y.year === year)} flex justify-between gap-6`}>
                        <span className="font-display text-2xl">{y.year}</span>
                        <span className="self-center text-[0.75rem] opacity-70">{y.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {months.length > 0 && (
                  <>
                    <h2 className="kicker mt-10">{d.content.month}</h2>
                    <ul className="mt-6 flex flex-wrap gap-1">
                      <li><Link href={`${base}?annee=${year}`} aria-current={!month ? 'page' : undefined} className={pill(!month)}>{d.content.allCategories}</Link></li>
                      {months.map((m) => (
                        <li key={m}><Link href={`${base}?annee=${year}&mois=${m}`} aria-current={m === month ? 'page' : undefined} className={`${pill(m === month)} capitalize`}>{d.months[m - 1]}</Link></li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </nav>
            <div className="lg:col-span-9">
              <EntryListing entries={list} locale={lang} d={d} rawPage={sp.page} basePath={`${base}?annee=${year}${month ? `&mois=${month}` : ''}`} variant="rows" emptyText={d.empty.news} showCollection />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
