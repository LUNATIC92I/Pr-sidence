import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { isLocale, localeRegistry } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getAlbums, getEntries, getFeatured, getPresident, getSite, entryHref, t } from '@/lib/content';
import { formatDate } from '@/lib/format';
import { HomeHero } from '@/components/home/HomeHero';
import { OfficialFigures } from '@/components/home/OfficialFigures';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { EntryCard, LeadEntry, EntryRow, categoryLabel } from '@/components/content/EntryCard';
import { MediaFrame } from '@/components/content/MediaFrame';
import { Reveal, PhotoReveal, DrawLine } from '@/components/motion/Reveal';
import { Icon } from '@/components/ui/Icon';

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const site = getSite();
  const president = getPresident();
  const news = getEntries('actualites');
  const speeches = getEntries('discours').slice(0, 3);
  const communiques = getEntries('communiques').slice(0, 4);
  const featured = getFeatured(4);
  const albums = getAlbums().slice(0, 4);
  const heroImage = site.hero ?? president.portrait;
  const l = `/${lang}`;

  let n = 0;
  const idx = () => String(++n).padStart(2, '0');

  return (
    <>
      <HomeHero
        locale={lang}
        image={heroImage ? { ...heroImage, alt: (lang === 'ar' && heroImage.alt_ar) || heroImage.alt } : null}
        labels={{
          republic: d.state.republic,
          presidency: d.state.presidency,
          motto: d.state.motto,
          mottoLabel: d.state.mottoLabel,
          welcome: d.home.heroWelcome,
          ctaActions: d.home.heroCtaActions,
          ctaSpeeches: d.home.heroCtaSpeeches,
          scroll: d.home.scroll,
          slot: d.empty.portraitSlot,
          slotHint: d.empty.portraitSlotHint,
        }}
      />

      {/* 01 — Actualités présidentielles */}
      <section id="actualites" aria-labelledby="h-news" className="py-24 md:py-32">
        <div className="shell">
          <SectionHeader id="h-news" index={idx()} kicker={d.home.newsKicker} title={d.home.newsTitle} link={{ href: `${l}/actualites`, label: d.home.newsAll }} />
          {news.length === 0 ? (
            <Reveal><EmptyState title={d.empty.title} text={d.empty.news} /></Reveal>
          ) : (
            <>
              <Reveal><LeadEntry e={news[0]} locale={lang} d={d} /></Reveal>
              {news.length > 1 && (
                <div className="mt-20 grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
                  {news.slice(1, 7).map((e, i) => (
                    <Reveal key={e.slug} delay={(i % 3) * 0.08}><EntryCard e={e} locale={lang} d={d} /></Reveal>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* 02 — À la une */}
      <section aria-labelledby="h-spotlight" className="on-dark relative overflow-hidden bg-navy-950 py-24 text-ivory md:py-32">
        <div aria-hidden className="colonnade absolute inset-0 opacity-60" />
        <div className="shell relative">
          <SectionHeader id="h-spotlight" tone="light" index={idx()} kicker={d.home.spotlightKicker} title={d.home.spotlightTitle} />
          {featured.length === 0 ? (
            <Reveal><EmptyState tone="dark" title={d.empty.title} text={d.empty.news} /></Reveal>
          ) : (
            <ol className="grid border-s border-t border-white/10 md:grid-cols-2">
              {featured.map((e, i) => (
                <Reveal as="li" key={`${e.collection}-${e.slug}`} delay={i * 0.08} className="group relative border-b border-e border-white/10 bg-navy-950">
                  <article className="flex h-full gap-6 p-8 transition-colors duration-500 group-hover:bg-navy-900 md:p-10">
                    <span aria-hidden className="font-display text-6xl italic leading-none text-gold-500/70">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <p className="ui text-[0.72rem] font-bold uppercase tracking-[0.16em] text-gold-400 rtl:tracking-normal">
                        {categoryLabel(e, d)} · <time dateTime={e.date}>{formatDate(e.date, lang)}</time>
                      </p>
                      <h3 className="mt-3 font-display text-[1.7rem] leading-snug">
                        <Link href={entryHref(lang, e)} className="link-reveal after:absolute after:inset-0">{t(e, 'title', lang)}</Link>
                      </h3>
                      <p className="mt-3 text-[0.95rem] leading-relaxed text-ivory/70 line-clamp-2">{t(e, 'summary', lang)}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </ol>
          )}
        </div>
      </section>

      {/* 03 — Le Président de la République */}
      <section aria-labelledby="h-president" className="relative overflow-hidden py-24 md:py-36">
        <div className="shell grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="relative lg:col-span-5">
            <div aria-hidden className="absolute -inset-4 -z-10 translate-x-6 translate-y-6 border border-gold-500/50 rtl:-translate-x-6" />
            <PhotoReveal>
              <MediaFrame
                image={president.portrait}
                locale={lang}
                ratio="aspect-[4/5]"
                sizes="(min-width:1024px) 40vw, 100vw"
                fallbackLabel={d.empty.portraitSlot}
                tone="dark"
              />
            </PhotoReveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p className="kicker"><span className="section-index text-base normal-case tracking-normal">{idx()}</span>{d.home.presidentKicker}</p>
              <h2 id="h-president" className="display-lg mt-6 text-navy-950">{lang === 'ar' ? president.name_ar : president.name}</h2>
              <p className="ui mt-4 text-[0.95rem] font-semibold text-gold-700">{d.president.role}</p>
            </Reveal>
            <DrawLine className="my-10" />
            <Reveal delay={0.1}>
              {president.intro[lang] ? (
                <p className="text-[1.15rem] leading-relaxed text-muted">{president.intro[lang]}</p>
              ) : (
                <>
                  <h3 className="ui text-[0.8rem] font-bold uppercase tracking-[0.16em] text-navy-950 rtl:tracking-normal">{d.president.milestones}</h3>
                  <ol className="mt-6 space-y-5">
                    {president.milestones.map((m) => (
                      <li key={m.date} className="grid grid-cols-[7.5rem_1fr] gap-5">
                        <time dateTime={m.date} className="font-display text-xl text-gold-700">{formatDate(m.date, lang)}</time>
                        <p className="text-[1rem] leading-relaxed text-ink">{m[lang]}</p>
                      </li>
                    ))}
                  </ol>
                  {president.milestones.some((m) => !m.verified) && (
                    <p className="ui mt-6 text-[0.75rem] italic text-muted">* {d.president.verify}</p>
                  )}
                </>
              )}
              <Link href={`${l}/president`} className="btn btn-primary mt-10">
                {d.home.presidentCta}
                <Icon name="arrow" className="btn-arrow size-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 04 — Discours / 05 — Communiqués */}
      <section aria-label={`${d.home.speechesTitle} — ${d.home.communiquesTitle}`} className="border-t border-line bg-paper py-24 md:py-32">
        <div className="shell grid gap-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeader index={idx()} kicker={d.home.speechesKicker} size="md" title={d.home.speechesTitle} link={{ href: `${l}/discours`, label: d.home.allSpeeches }} />
            {speeches.length === 0 ? (
              <EmptyState compact title={d.empty.title} text={d.empty.speeches} />
            ) : (
              <div>
                {speeches.map((e) => <EntryRow key={e.slug} e={e} locale={lang} d={d} />)}
              </div>
            )}
          </div>
          <div>
            <SectionHeader index={idx()} kicker={d.home.communiquesKicker} size="md" title={d.home.communiquesTitle} link={{ href: `${l}/communiques`, label: d.home.allCommuniques }} />
            {communiques.length === 0 ? (
              <EmptyState compact title={d.empty.title} text={d.empty.communiques} />
            ) : (
              <div>
                {communiques.map((e) => <EntryRow key={e.slug} e={e} locale={lang} d={d} />)}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 06 — Galerie présidentielle */}
      <section aria-labelledby="h-gallery" className="py-24 md:py-32">
        <div className="shell">
          <SectionHeader id="h-gallery" index={idx()} kicker={d.home.galleryKicker} title={d.home.galleryTitle} link={{ href: `${l}/galerie`, label: d.home.galleryCta }} />
          {albums.length === 0 ? (
            <Reveal><EmptyState title={d.empty.title} text={d.empty.gallery} /></Reveal>
          ) : (
            <ul className="grid auto-rows-[14rem] gap-4 md:grid-cols-4 md:auto-rows-[16rem]">
              {albums.map((a, i) => {
                const cover = a.photos[0];
                return (
                  <Reveal as="li" key={a.slug} delay={i * 0.06} className={`group relative overflow-hidden ${i === 0 ? 'md:col-span-2 md:row-span-2' : ''} ${i === 3 ? 'md:col-span-2' : ''}`}>
                    <Image src={cover.src} alt={(lang === 'ar' && cover.alt_ar) || cover.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6 text-ivory">
                      <p className="ui text-[0.7rem] font-bold uppercase tracking-[0.16em] text-gold-400 rtl:tracking-normal">{d.categories[a.category]} · {a.photos.length} {d.content.photos}</p>
                      <h3 className="mt-2 font-display text-2xl leading-snug">
                        <Link href={`${l}/galerie/${a.slug}`} className="link-reveal after:absolute after:inset-0">{t(a, 'title', lang)}</Link>
                      </h3>
                    </div>
                  </Reveal>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Repères officiels : affichés uniquement si des statistiques vérifiées sont fournies */}
      {site.officialFigures.length > 0 && (
        <section aria-label={d.home.figuresKicker} className="on-dark bg-navy-950 py-20 text-ivory">
          <div className="shell">
            <p className="kicker kicker-light mb-10">{d.home.figuresKicker}</p>
            <OfficialFigures intl={localeRegistry[lang].intl} items={site.officialFigures.map((f) => ({ value: f.value, suffix: f.suffix, label: f[lang], source: f.source }))} />
          </div>
        </section>
      )}
    </>
  );
}
