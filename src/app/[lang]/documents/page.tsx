import type { Metadata } from 'next';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { getDocuments, getAllEntries, t, entryHref } from '@/lib/content';
import { formatDate } from '@/lib/format';
import { PageHero } from '@/components/ui/PageHero';
import { EmptyState } from '@/components/ui/EmptyState';
import { CategoryFilter } from '@/components/content/CategoryFilter';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/motion/Reveal';
import Link from 'next/link';

export async function generateMetadata({ params }: PageProps<'/[lang]/documents'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.documents, description: d.pages.documentsLead, path: '/documents' });
}

export default async function DocumentsPage({ params, searchParams }: PageProps<'/[lang]/documents'>) {
  const { lang, d } = await resolveLocale(params);
  const sp = await searchParams;
  const docs = getDocuments();
  // Les PDF joints aux discours et communiqués sont également répertoriés ici.
  const attached = getAllEntries().filter((e) => e.pdf);
  const kinds = [...new Set(docs.map((x) => x.kind))];
  const raw = Array.isArray(sp.type) ? sp.type[0] : sp.type;
  const current = raw && (kinds as string[]).includes(raw) ? raw : null;
  const list = current ? docs.filter((x) => x.kind === current) : docs;
  const base = `/${lang}/documents`;
  return (
    <>
      <PageHero kicker={d.nav.media} title={d.nav.documents} lead={d.pages.documentsLead} crumbs={[home(lang, d), { label: d.nav.documents, href: base }]} crumbLabel={d.a11y.breadcrumb} />
      <div className="shell py-16 md:py-24">
        {kinds.length > 1 && (
          <div className="mb-12">
            <CategoryFilter label={d.content.category} current={current ?? 'all'} items={[{ key: 'all', label: d.content.allCategories, href: base, count: docs.length }, ...kinds.map((k) => ({ key: k, label: d.pages.documentKinds[k], href: `${base}?type=${k}`, count: docs.filter((x) => x.kind === k).length }))]} />
          </div>
        )}
        {list.length === 0 && attached.length === 0 ? (
          <EmptyState title={d.empty.title} text={d.empty.documents} />
        ) : (
          <ul className="grid border-s border-t border-line md:grid-cols-2">
            {list.map((doc, i) => (
              <Reveal as="li" key={doc.slug} delay={(i % 2) * 0.06} className="group relative flex gap-6 border-b border-e border-line bg-ivory p-8 transition-colors hover:bg-paper">
                <span className="grid size-14 shrink-0 place-items-center border border-gold-500/60 text-gold-700"><Icon name="document" className="size-6" /></span>
                <div className="flex-1">
                  <p className="ui text-[0.72rem] font-bold uppercase tracking-[0.16em] text-gold-700 rtl:tracking-normal">
                    {d.pages.documentKinds[doc.kind]} · <time dateTime={doc.date}>{formatDate(doc.date, lang)}</time>
                  </p>
                  <h2 className="mt-2 font-display text-2xl leading-snug text-navy-950">{t(doc, 'title', lang)}</h2>
                  {doc.summary && <p className="mt-2 text-[0.95rem] text-muted">{t(doc, 'summary', lang)}</p>}
                  <p className="ui mt-2 text-[0.78rem] text-muted">PDF{doc.pages ? ` · ${doc.pages} p.` : ''}{doc.sizeKb ? ` · ${doc.sizeKb >= 1024 ? `${(doc.sizeKb / 1024).toFixed(1)} Mo` : `${doc.sizeKb} Ko`}` : ''}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a href={doc.file} target="_blank" rel="noopener" className="btn btn-outline !min-h-10 !px-4 !py-2 !text-[0.7rem]">{d.content.viewPdf}</a>
                    <a href={doc.file} download className="btn btn-primary !min-h-10 !px-4 !py-2 !text-[0.7rem]"><Icon name="download" className="size-4" />{d.content.download}</a>
                  </div>
                </div>
              </Reveal>
            ))}
            {!current && attached.map((e) => (
              <li key={`${e.collection}-${e.slug}`} className="group relative flex gap-6 border-b border-e border-line bg-ivory p-8">
                <span className="grid size-14 shrink-0 place-items-center border border-gold-500/60 text-gold-700"><Icon name="document" className="size-6" /></span>
                <div className="flex-1">
                  <p className="ui text-[0.72rem] font-bold uppercase tracking-[0.16em] text-gold-700 rtl:tracking-normal">
                    {e.collection === 'discours' ? d.pages.documentKinds.discours : d.pages.documentKinds.communique} · <time dateTime={e.date}>{formatDate(e.date, lang)}</time>
                  </p>
                  <h2 className="mt-2 font-display text-2xl leading-snug text-navy-950"><Link href={entryHref(lang, e)} className="link-reveal">{t(e, 'title', lang)}</Link></h2>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a href={e.pdf} download className="btn btn-primary !min-h-10 !px-4 !py-2 !text-[0.7rem]"><Icon name="download" className="size-4" />{d.content.download}</a>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
