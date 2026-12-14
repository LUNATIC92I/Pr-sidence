import type { Entry } from '@/lib/content';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import { clampPage } from '@/lib/format';
import { EntryCard, EntryRow, LeadEntry } from './EntryCard';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal } from '@/components/motion/Reveal';

export const PER_PAGE = { editorial: 13, rows: 12 } as const;

/** Liste paginée côté serveur (fonctionne sans JavaScript, URL propres ?page=N). */
export function EntryListing({
  entries, locale, d, rawPage, basePath, variant = 'editorial', emptyText, showCollection = false,
}: {
  entries: Entry[]; locale: Locale; d: Dictionary; rawPage: string | string[] | undefined; basePath: string;
  variant?: 'editorial' | 'rows'; emptyText: string; showCollection?: boolean;
}) {
  if (entries.length === 0) return <EmptyState title={d.empty.title} text={emptyText} />;
  const per = PER_PAGE[variant];
  const total = Math.ceil(entries.length / per);
  const page = clampPage(rawPage, total);
  const slice = entries.slice((page - 1) * per, page * per);
  const labels = { pagination: d.a11y.pagination, previous: d.a11y.previous, next: d.a11y.next, page: d.content.page };
  const hrefFor = (p: number) => (p === 1 ? basePath : `${basePath}${basePath.includes("?") ? "&" : "?"}page=${p}`);

  return (
    <>
      <p className="meta mb-10" aria-live="polite">
        {entries.length} {d.content.results}{total > 1 ? ` · ${d.content.page} ${page} / ${total}` : ''}
      </p>
      {variant === 'editorial' ? (
        <>
          {page === 1 && <Reveal><LeadEntry e={slice[0]} locale={locale} d={d} /></Reveal>}
          <div className={`grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 ${page === 1 ? 'mt-20' : ''}`}>
            {(page === 1 ? slice.slice(1) : slice).map((e, i) => (
              <Reveal key={`${e.collection}-${e.slug}`} delay={(i % 3) * 0.07}><EntryCard e={e} locale={locale} d={d} /></Reveal>
            ))}
          </div>
        </>
      ) : (
        <div className="border-b border-line">
          {slice.map((e) => <EntryRow key={`${e.collection}-${e.slug}`} e={e} locale={locale} d={d} showCollection={showCollection} />)}
        </div>
      )}
      <Pagination current={page} total={total} hrefFor={hrefFor} labels={labels} />
    </>
  );
}
