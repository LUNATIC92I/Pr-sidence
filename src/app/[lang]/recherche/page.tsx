import type { Metadata } from 'next';
import Link from 'next/link';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { search, type SearchType } from '@/lib/search';
import { formatDate } from '@/lib/format';
import { PageHero } from '@/components/ui/PageHero';
import { Icon } from '@/components/ui/Icon';
import { CategoryFilter } from '@/components/content/CategoryFilter';

const TYPES: SearchType[] = ['actualite', 'discours', 'communique', 'document', 'album', 'page'];

export async function generateMetadata({ params }: PageProps<'/[lang]/recherche'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.search.title, path: '/recherche', noindex: true });
}

export default async function SearchPage({ params, searchParams }: PageProps<'/[lang]/recherche'>) {
  const { lang, d } = await resolveLocale(params);
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q ?? '').slice(0, 120);
  const typeRaw = Array.isArray(sp.type) ? sp.type[0] : sp.type;
  const type = TYPES.includes(typeRaw as SearchType) ? (typeRaw as SearchType) : undefined;
  const all = q ? search(q, lang) : [];
  const results = type ? all.filter((r) => r.type === type) : all;
  const base = `/${lang}/recherche`;
  const qs = (t?: string) => `${base}?q=${encodeURIComponent(q)}${t ? `&type=${t}` : ''}`;

  return (
    <>
      <PageHero kicker={d.nav.search} title={d.search.title} lead={d.search.lead} crumbs={[home(lang, d), { label: d.nav.search, href: base }]} crumbLabel={d.a11y.breadcrumb} />
      <div className="shell py-16 md:py-20">
        <form action={base} method="get" role="search" className="mx-auto max-w-4xl">
          <label htmlFor="q" className="kicker">{d.search.label}</label>
          <div className="mt-5 flex items-end gap-4 border-b-2 border-navy-950 pb-2 focus-within:border-gold-500">
            <input id="q" name="q" type="search" defaultValue={q} minLength={2} maxLength={120} required placeholder={d.header.searchPlaceholder} className="w-full bg-transparent font-display text-3xl text-navy-950 placeholder:text-muted/60 focus:outline-none md:text-4xl" />
            {type && <input type="hidden" name="type" value={type} />}
            <button type="submit" className="btn btn-primary shrink-0"><Icon name="search" className="size-4" /><span className="hidden sm:inline">{d.header.searchSubmit}</span></button>
          </div>
        </form>

        <div className="mx-auto mt-16 max-w-4xl">
          {!q ? null : q.trim().length < 2 ? (
            <p className="text-muted">{d.search.minChars}</p>
          ) : (
            <>
              <p className="meta" aria-live="polite">
                {results.length} {d.content.results} — {d.search.resultsFor} « <span className="text-navy-950">{q}</span> »
              </p>
              {all.length > 0 && (
                <div className="mt-8">
                  <CategoryFilter
                    label={d.search.type}
                    current={type ?? 'all'}
                    items={[{ key: 'all', label: d.search.all, href: qs(), count: all.length }, ...TYPES.map((t) => ({ key: t, label: d.search.types[t], href: qs(t), count: all.filter((r) => r.type === t).length })).filter((x) => x.count > 0)]}
                  />
                </div>
              )}
              {results.length === 0 ? (
                <p className="mt-10 text-lg text-muted">{d.empty.search}</p>
              ) : (
                <ol className="mt-6">
                  {results.map((r) => (
                    <li key={r.href} className="group relative border-b border-line py-7">
                      <p className="ui text-[0.72rem] font-bold uppercase tracking-[0.16em] text-gold-700 rtl:tracking-normal">
                        {d.search.types[r.type]}{r.date ? <> · <time dateTime={r.date}>{formatDate(r.date, lang)}</time></> : null}
                      </p>
                      <h2 className="mt-2 font-display text-2xl text-navy-950">
                        <Link href={r.href} className="link-reveal after:absolute after:inset-0">{r.title}</Link>
                      </h2>
                      {r.excerpt && <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{r.excerpt}</p>}
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
