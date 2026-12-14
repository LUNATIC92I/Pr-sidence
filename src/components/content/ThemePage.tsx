import { getAllEntries } from '@/lib/content';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import { THEMES, type ThemeSlug } from '@/lib/routes';
import { home } from '@/lib/page';
import { PageHero } from '@/components/ui/PageHero';
import { EntryListing } from './EntryListing';
import { CategoryFilter } from './CategoryFilter';

const LAYOUT: Record<ThemeSlug, { hero: 'standard' | 'split' | 'centered' | 'monumental'; list: 'editorial' | 'rows' }> = {
  'activites-presidentielles': { hero: 'monumental', list: 'editorial' },
  'deplacements-officiels': { hero: 'split', list: 'editorial' },
  'cooperation-internationale': { hero: 'centered', list: 'editorial' },
  'conseil-des-ministres': { hero: 'standard', list: 'rows' },
};

/** Rubrique thématique : agrège les publications (toutes collections) des catégories associées. */
export function ThemePage({ theme, lang, d, rawPage, rawCat }: { theme: ThemeSlug; lang: Locale; d: Dictionary; rawPage: string | string[] | undefined; rawCat?: string | string[] }) {
  const cats = THEMES[theme] as readonly string[];
  const entries = getAllEntries().filter((e) => e.category && cats.includes(e.category));
  const catParam = Array.isArray(rawCat) ? rawCat[0] : rawCat;
  const current = catParam && cats.includes(catParam) ? catParam : null;
  const list = current ? entries.filter((e) => e.category === current) : entries;
  const base = `/${lang}/${theme}`;
  const meta = d.themes[theme];
  const layout = LAYOUT[theme];
  const counts = cats.map((c) => ({ c, n: entries.filter((e) => e.category === c).length }));

  return (
    <>
      <PageHero
        variant={layout.hero}
        kicker={d.nav.news}
        title={meta.title}
        lead={meta.lead}
        crumbs={[home(lang, d), { label: d.nav.news, href: `/${lang}/actualites` }, { label: meta.title, href: base }]}
        crumbLabel={d.a11y.breadcrumb}
        aside={
          <dl className="grid grid-cols-2 gap-px bg-white/10">
            <div className="bg-navy-950 p-6">
              <dt className="ui text-[0.75rem] text-ivory/65">{d.content.results}</dt>
              <dd className="mt-2 font-display text-5xl text-gold-400">{entries.length}</dd>
            </div>
            <div className="bg-navy-950 p-6">
              <dt className="ui text-[0.75rem] text-ivory/65">{d.content.year}</dt>
              <dd className="mt-2 font-display text-5xl text-gold-400">{entries[0] ? new Date(entries[0].date).getUTCFullYear() : '—'}</dd>
            </div>
          </dl>
        }
      />
      <div className="shell py-16 md:py-24">
        {cats.length > 1 && counts.some((x) => x.n > 0) && (
          <div className="mb-14">
            <CategoryFilter
              label={d.content.category}
              current={current ?? 'all'}
              items={[
                { key: 'all', label: d.content.allCategories, href: base, count: entries.length },
                ...counts.filter((x) => x.n > 0).map((x) => ({ key: x.c, label: d.categories[x.c as keyof typeof d.categories], href: `${base}?categorie=${x.c}`, count: x.n })),
              ]}
            />
          </div>
        )}
        <div className={layout.list === 'rows' ? 'mx-auto max-w-5xl' : ''}>
          <EntryListing entries={list} locale={lang} d={d} rawPage={rawPage} basePath={current ? `${base}?categorie=${current}` : base} variant={layout.list} emptyText={d.empty.category} showCollection />
        </div>
      </div>
    </>
  );
}
