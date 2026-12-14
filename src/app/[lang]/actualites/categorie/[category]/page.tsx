import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { getEntries } from '@/lib/content';
import { CATEGORY_SLUGS, type CategorySlug } from '@/lib/content/schema';
import { categoryHref } from '@/lib/routes';
import { PageHero } from '@/components/ui/PageHero';
import { EntryListing } from '@/components/content/EntryListing';
import { CategoryFilter } from '@/components/content/CategoryFilter';

function asCategory(v: string): CategorySlug {
  if (!(CATEGORY_SLUGS as readonly string[]).includes(v)) notFound();
  return v as CategorySlug;
}

export async function generateMetadata({ params }: PageProps<'/[lang]/actualites/categorie/[category]'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  const { category } = await params;
  const c = asCategory(category);
  return buildMetadata(lang, { title: d.categories[c], description: d.pages.newsLead, path: `/actualites/categorie/${c}` });
}

export default async function CategoryPage({ params, searchParams }: PageProps<'/[lang]/actualites/categorie/[category]'>) {
  const { lang, d } = await resolveLocale(params);
  const { category } = await params;
  const c = asCategory(category);
  const canonical = categoryHref(lang, c);
  if (!canonical.includes('/categorie/')) permanentRedirect(canonical); // garde-fou (le Proxy redirige déjà en 308)
  const { page } = await searchParams;
  const all = getEntries('actualites');
  const list = all.filter((e) => e.category === c);
  const cats = CATEGORY_SLUGS.map((k) => ({ key: k, label: d.categories[k], href: categoryHref(lang, k), count: all.filter((e) => e.category === k).length })).filter((k) => k.count > 0 || k.key === c);
  return (
    <>
      <PageHero
        kicker={d.nav.news}
        title={d.categories[c]}
        lead={d.pages.newsLead}
        crumbs={[home(lang, d), { label: d.nav.news, href: `/${lang}/actualites` }, { label: d.categories[c], href: canonical }]}
        crumbLabel={d.a11y.breadcrumb}
      />
      <div className="shell py-16 md:py-24">
        <div className="mb-14">
          <CategoryFilter label={d.content.category} current={c} items={[{ key: 'all', label: d.content.allCategories, href: `/${lang}/actualites`, count: all.length }, ...cats]} />
        </div>
        <EntryListing entries={list} locale={lang} d={d} rawPage={page} basePath={canonical} emptyText={d.empty.category} />
      </div>
    </>
  );
}
