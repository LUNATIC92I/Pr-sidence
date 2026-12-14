import type { Metadata } from 'next';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { getEntries } from '@/lib/content';
import { PageHero } from '@/components/ui/PageHero';
import { EntryListing } from '@/components/content/EntryListing';
import { CategoryFilter } from '@/components/content/CategoryFilter';

export async function generateMetadata({ params }: PageProps<'/[lang]/communiques'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.communiquesLong, description: d.pages.communiquesLead, path: '/communiques' });
}

export default async function CommuniquesPage({ params, searchParams }: PageProps<'/[lang]/communiques'>) {
  const { lang, d } = await resolveLocale(params);
  const sp = await searchParams;
  const all = getEntries('communiques');
  const years = [...new Set(all.map((e) => new Date(e.date).getUTCFullYear()))].sort((a, b) => b - a);
  const yearRaw = Array.isArray(sp.annee) ? sp.annee[0] : sp.annee;
  const year = yearRaw && years.includes(Number(yearRaw)) ? Number(yearRaw) : null;
  const list = year ? all.filter((e) => new Date(e.date).getUTCFullYear() === year) : all;
  const base = `/${lang}/communiques`;
  return (
    <>
      <PageHero
        variant="centered"
        kicker={d.home.communiquesKicker}
        title={d.nav.communiquesLong}
        lead={d.pages.communiquesLead}
        crumbs={[home(lang, d), { label: d.nav.communiquesLong, href: base }]}
        crumbLabel={d.a11y.breadcrumb}
      />
      <div className="shell py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          {years.length > 1 && (
            <div className="mb-12">
              <CategoryFilter
                label={d.content.year}
                current={year ? String(year) : 'all'}
                items={[{ key: 'all', label: d.content.allYears, href: base }, ...years.map((y) => ({ key: String(y), label: String(y), href: `${base}?annee=${y}` }))]}
              />
            </div>
          )}
          <EntryListing entries={list} locale={lang} d={d} rawPage={sp.page} basePath={year ? `${base}?annee=${year}` : base} variant="rows" emptyText={d.empty.communiques} />
        </div>
      </div>
    </>
  );
}
