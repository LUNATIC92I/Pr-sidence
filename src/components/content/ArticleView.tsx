import Image from 'next/image';
import Link from 'next/link';
import { headers } from 'next/headers';
import type { Entry } from '@/lib/content';
import { fieldLang, getRelated, isFallback, t } from '@/lib/content';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import { localeRegistry } from '@/lib/i18n/config';
import { formatDate } from '@/lib/format';
import { siteUrl } from '@/lib/seo';
import { Breadcrumbs, type Crumb } from '@/components/ui/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { Icon } from '@/components/ui/Icon';
import { ShareBar } from './ShareBar';
import { EntryCard, categoryLabel } from './EntryCard';
import { HeroText } from '@/components/ui/HeroText';
import { PhotoReveal, Reveal } from '@/components/motion/Reveal';
import { EmptyState } from '@/components/ui/EmptyState';

/** Page détaillée d'une actualité, d'un discours ou d'un communiqué. */
export async function ArticleView({ e, locale, d, crumbs }: { e: Entry; locale: Locale; d: Dictionary; crumbs: Crumb[] }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const fallback = isFallback(e, locale);
  const title = t(e, 'title', locale);
  const html = locale === 'ar' && e.html_ar ? e.html_ar : e.html;
  const bodyLang = locale === 'ar' && !e.html_ar ? 'fr' : undefined;
  const path = `/${locale}/${e.collection}/${e.slug}`;
  const related = getRelated(e);
  const base = siteUrl();

  const ld = {
    '@context': 'https://schema.org',
    '@type': e.collection === 'actualites' ? 'NewsArticle' : 'Article',
    headline: title,
    description: t(e, 'summary', locale),
    datePublished: e.date,
    dateModified: e.updated ?? e.date,
    inLanguage: bodyLang ? 'fr' : localeRegistry[locale].htmlLang,
    mainEntityOfPage: `${base}${path}`,
    author: { '@id': `${base}/#organisation` },
    publisher: { '@id': `${base}/#organisation` },
    ...(e.image ? { image: [`${base}${e.image.src}`] } : {}),
    ...(e.collection === 'discours' ? { genre: 'Discours officiel' } : {}),
    ...(e.pdf ? { associatedMedia: { '@type': 'MediaObject', contentUrl: `${base}${e.pdf}`, encodingFormat: 'application/pdf' } } : {}),
  };

  return (
    <article>
      <header className="on-dark relative overflow-hidden bg-navy-950 text-ivory">
        <div aria-hidden className="colonnade absolute inset-0 opacity-60" />
        <div className="shell relative pb-16 pt-40 md:pt-48">
          <Breadcrumbs items={crumbs} label={d.a11y.breadcrumb} />
          <div className="mt-12 max-w-5xl" {...fieldLang(e, 'title', locale)}>
            <HeroText kicker={categoryLabel(e, d)} title={title} lead={t(e, 'summary', locale)} />
          </div>
          <dl className="ui mt-10 flex flex-wrap gap-x-10 gap-y-3 text-[0.85rem] text-ivory/75">
            <div className="flex gap-2"><dt className="text-gold-400">{d.content.publishedOn}</dt><dd><time dateTime={e.date}>{formatDate(e.date, locale)}</time></dd></div>
            {e.updated && <div className="flex gap-2"><dt className="text-gold-400">{d.content.updatedOn}</dt><dd><time dateTime={e.updated}>{formatDate(e.updated, locale)}</time></dd></div>}
            {e.place && <div className="flex gap-2"><dt className="text-gold-400">{d.content.place}</dt><dd>{t(e, 'place', locale)}</dd></div>}
            {e.reference && <div className="flex gap-2"><dt className="text-gold-400">{d.content.reference}</dt><dd dir="ltr">{e.reference}</dd></div>}
            <div className="flex gap-2"><dd>{e.minutes} {d.content.minutesRead}</dd></div>
          </dl>
        </div>
        <div className="tricolor h-[3px]" aria-hidden><span /><span /><span /></div>
      </header>

      {e.image && (
        <figure className="shell -mb-4 mt-12 md:mt-16">
          <PhotoReveal className="aspect-[16/9] bg-navy-100">
            <Image src={e.image.src} alt={(locale === 'ar' && e.image.alt_ar) || e.image.alt} fill priority sizes="(min-width:1408px) 1312px, 100vw" className="object-cover" />
          </PhotoReveal>
          {(e.image.caption || e.image.credit) && (
            <figcaption className="ui mt-4 flex flex-wrap justify-between gap-2 text-[0.82rem] text-muted">
              <span>{(locale === 'ar' && e.image.caption_ar) || e.image.caption}</span>
              {e.image.credit && <span>© {e.image.credit}</span>}
            </figcaption>
          )}
        </figure>
      )}

      <div className="shell grid gap-14 py-20 lg:grid-cols-12 lg:gap-10">
        <aside className="order-2 lg:order-1 lg:col-span-3">
          <div className="space-y-8 lg:sticky lg:top-28">
            {e.pdf && (
              <div className="border border-line bg-paper p-6">
                <Icon name="document" className="size-8 text-gold-700" />
                <p className="ui mt-4 text-[0.8rem] font-bold uppercase tracking-[0.14em] text-navy-950 rtl:tracking-normal">PDF</p>
                <div className="mt-5 flex flex-col gap-2">
                  <a href={e.pdf} download className="btn btn-primary !text-[0.72rem]"><Icon name="download" className="size-4" />{d.content.download}</a>
                  <a href={e.pdf} target="_blank" rel="noopener" className="btn btn-outline !text-[0.72rem]">{d.content.viewPdf}</a>
                </div>
              </div>
            )}
            <ShareBar
              title={title}
              path={path}
              labels={{ share: d.content.share, copyLink: d.content.copyLink, linkCopied: d.content.linkCopied, email: d.content.email, print: d.content.print, newWindow: d.a11y.newWindow }}
            />
            {e.source && (
              <p className="ui text-[0.8rem] text-muted">
                {d.content.source} :{' '}
                <a href={e.source} target="_blank" rel="noopener noreferrer" className="text-navy-800 underline decoration-gold-500 underline-offset-4">{d.content.sourceOriginal}</a>
              </p>
            )}
          </div>
        </aside>
        <div className="order-1 lg:order-2 lg:col-span-8 lg:col-start-5">
          {fallback && <p className="ui mb-8 inline-block border border-gold-500/50 px-3 py-1 text-[0.8rem] text-gold-700">{d.content.frenchOnly}</p>}
          {html.trim() ? (
            <div className="official-text max-w-[68ch]" lang={bodyLang} dir={bodyLang ? 'ltr' : undefined} dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <EmptyState compact title={d.empty.slot} text={d.empty.textSlot} />
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="h-related" className="border-t border-line bg-paper py-20 [--card-bg:var(--color-paper)]">
          <div className="shell">
            <h2 id="h-related" className="display-md text-navy-950">{d.content.related}</h2>
            <div className="mt-12 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r, i) => <Reveal key={r.slug} delay={i * 0.07}><EntryCard e={r} locale={locale} d={d} /></Reveal>)}
            </div>
            <Link href={`/${locale}/${e.collection}`} className="btn btn-outline mt-14">{d.content.readMore}<Icon name="arrow" className="btn-arrow size-4" /></Link>
          </div>
        </section>
      )}
      <JsonLd data={ld} nonce={nonce} />
    </article>
  );
}
