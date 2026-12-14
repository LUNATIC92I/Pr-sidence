import Link from 'next/link';
import type { Entry } from '@/lib/content';
import { entryHref, fieldLang, isFallback, t } from '@/lib/content';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import { formatDate } from '@/lib/format';
import { MediaFrame } from './MediaFrame';
import { Icon } from '@/components/ui/Icon';

export function categoryLabel(e: Entry, d: Dictionary) {
  if (e.category) return d.categories[e.category];
  return e.collection === 'discours' ? d.nav.speeches : e.collection === 'communiques' ? d.nav.communiques : d.nav.news;
}

function Meta({ e, locale, d, tone = 'dark' }: { e: Entry; locale: Locale; d: Dictionary; tone?: 'dark' | 'light' }) {
  return (
    <p className={`ui flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.75rem] font-bold uppercase tracking-[0.14em] rtl:tracking-normal ${tone === 'dark' ? 'text-gold-700' : 'text-gold-400'}`}>
      <span>{categoryLabel(e, d)}</span>
      <span aria-hidden className="h-px w-4 bg-current opacity-60" />
      <time dateTime={e.date} className={`normal-case tracking-normal ${tone === 'dark' ? 'text-muted' : 'text-ivory/70'}`}>{formatDate(e.date, locale)}</time>
    </p>
  );
}

function FallbackNote({ e, locale, d }: { e: Entry; locale: Locale; d: Dictionary }) {
  if (!isFallback(e, locale)) return null;
  return <span lang="fr" className="ui mt-3 inline-block border border-gold-500/40 px-2 py-0.5 text-[0.7rem] text-gold-700">{d.content.frenchOnly}</span>;
}

/** Article principal : grande composition éditoriale asymétrique. */
export function LeadEntry({ e, locale, d }: { e: Entry; locale: Locale; d: Dictionary }) {
  return (
    <article className="group relative grid gap-8 lg:grid-cols-12 lg:gap-12">
      <Link href={entryHref(locale, e)} className="block lg:col-span-7" tabIndex={-1} aria-hidden>
        <MediaFrame image={e.image} locale={locale} ratio="aspect-[4/3] lg:aspect-[16/11]" sizes="(min-width:1024px) 58vw, 100vw" priority fallbackLabel={categoryLabel(e, d)} />
      </Link>
      <div className="flex flex-col justify-center lg:col-span-5">
        <Meta e={e} locale={locale} d={d} />
        <h3 className="display-md mt-5 text-navy-950" {...fieldLang(e, 'title', locale)}>
          <Link href={entryHref(locale, e)} className="link-reveal after:absolute after:inset-0">{t(e, 'title', locale)}</Link>
        </h3>
        <p className="mt-5 text-[1.05rem] leading-relaxed text-muted line-clamp-4" {...fieldLang(e, 'summary', locale)}>{t(e, 'summary', locale)}</p>
        <FallbackNote e={e} locale={locale} d={d} />
        <span className="ui mt-8 inline-flex items-center gap-3 text-[0.8rem] font-bold uppercase tracking-[0.14em] text-navy-950 rtl:tracking-normal">
          {e.collection === 'discours' ? d.content.readSpeech : e.collection === 'communiques' ? d.content.readCommunique : d.content.readArticle}
          <Icon name="arrow" className="size-4 text-gold-700 transition-transform duration-500 group-hover:translate-x-1.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-1.5" />
        </span>
      </div>
    </article>
  );
}

/** Carte de grille avec photographie. */
export function EntryCard({ e, locale, d, sizes = '(min-width:1024px) 30vw, (min-width:640px) 50vw, 100vw' }: { e: Entry; locale: Locale; d: Dictionary; sizes?: string }) {
  return (
    <article className="group relative flex flex-col">
      <MediaFrame image={e.image} locale={locale} sizes={sizes} fallbackLabel={categoryLabel(e, d)} />
      <div className="relative -mt-6 me-6 flex flex-1 flex-col bg-[var(--card-bg,var(--color-ivory))] pe-2 pt-6 transition-transform duration-500 group-hover:-translate-y-1">
        <Meta e={e} locale={locale} d={d} />
        <h3 className="mt-3 font-display text-[1.55rem] leading-[1.18] text-navy-950" {...fieldLang(e, 'title', locale)}>
          <Link href={entryHref(locale, e)} className="link-reveal after:absolute after:inset-0">{t(e, 'title', locale)}</Link>
        </h3>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-muted line-clamp-3" {...fieldLang(e, 'summary', locale)}>{t(e, 'summary', locale)}</p>
        <FallbackNote e={e} locale={locale} d={d} />
      </div>
    </article>
  );
}

/** Ligne de liste (discours, communiqués, archives) : date en exergue, titre, résumé. */
export function EntryRow({ e, locale, d, showCollection = false }: { e: Entry; locale: Locale; d: Dictionary; showCollection?: boolean }) {
  const date = new Date(e.date);
  return (
    <article className="group relative grid grid-cols-[4.5rem_1fr] gap-5 border-t border-line py-8 transition-colors sm:grid-cols-[7rem_1fr_auto] sm:gap-8">
      <time dateTime={e.date} className="flex flex-col leading-none text-navy-950">
        <span className="font-display text-[2.6rem] font-semibold sm:text-5xl">{String(date.getUTCDate()).padStart(2, '0')}</span>
        <span className="ui mt-2 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-gold-700 rtl:tracking-normal">
          {d.months[date.getUTCMonth()]} {date.getUTCFullYear()}
        </span>
      </time>
      <div>
        {(showCollection || e.category) && (
          <p className="ui text-[0.72rem] font-bold uppercase tracking-[0.16em] text-gold-700 rtl:tracking-normal">{categoryLabel(e, d)}</p>
        )}
        <h3 className="mt-2 font-display text-[1.45rem] leading-snug text-navy-950 sm:text-[1.7rem]" {...fieldLang(e, 'title', locale)}>
          <Link href={entryHref(locale, e)} className="link-reveal after:absolute after:inset-0">{t(e, 'title', locale)}</Link>
        </h3>
        <p className="mt-2 max-w-3xl text-[0.95rem] leading-relaxed text-muted line-clamp-2" {...fieldLang(e, 'summary', locale)}>{t(e, 'summary', locale)}</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <FallbackNote e={e} locale={locale} d={d} />
          {e.pdf && <span className="ui inline-flex items-center gap-1.5 text-[0.72rem] font-bold uppercase tracking-wider text-navy-800"><Icon name="document" className="size-4" />PDF</span>}
        </div>
      </div>
      <span aria-hidden className="hidden size-12 place-items-center self-center border border-line text-navy-950 transition-all duration-500 group-hover:border-navy-950 group-hover:bg-navy-950 group-hover:text-ivory sm:grid">
        <Icon name="arrow" className="size-4 rtl:-scale-x-100" />
      </span>
    </article>
  );
}
