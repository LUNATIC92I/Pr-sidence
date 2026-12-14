import type { Metadata } from 'next';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { getEntries } from '@/lib/content';
import { CATEGORY_SLUGS } from '@/lib/content/schema';
import { categoryHref } from '@/lib/routes';
import { PageHero } from '@/components/ui/PageHero';
import { EntryListing } from '@/components/content/EntryListing';
import { CategoryFilter } from '@/components/content/CategoryFilter';

export async function generateMetadata({ params }: PageProps<'/[lang]/actualites'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.news, description: d.pages.newsLead, path: '/actualites' });
}

export default async function NewsPage({ params, searchParams }: PageProps<'/[lang]/actualites'>) {
  const { lang, d } = await resolveLocale(params);
  const { page } = await searchParams;
  const all = getEntries('actualites');
  const cats = CATEGORY_SLUGS.map((c) => ({ key: c, label: d.categories[c], href: categoryHref(lang, c), count: all.filter((e) => e.category === c).length })).filter((c) => c.count > 0);
  return (
    <>
      <PageHero kicker={d.nav.news} title={d.home.newsTitle} lead={d.pages.newsLead} crumbs={[home(lang, d), { label: d.nav.news, href: `/${lang}/actualites` }]} crumbLabel={d.a11y.breadcrumb} />
      <div className="shell py-16 md:py-24">
        {cats.length > 0 && (
          <div className="mb-14">
            <CategoryFilter label={d.content.category} current="all" items={[{ key: 'all', label: d.content.allCategories, href: `/${lang}/actualites`, count: all.length }, ...cats]} />
          </div>
        )}
        <EntryListing entries={all} locale={lang} d={d} rawPage={page} basePath={`/${lang}/actualites`} emptyText={d.empty.news} />
      </div>
    </>
  );
}
