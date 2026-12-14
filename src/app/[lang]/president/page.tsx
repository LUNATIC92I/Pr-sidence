import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata, siteUrl } from '@/lib/seo';
import { getAllEntries, getEntries, getPresident } from '@/lib/content';
import { formatDate } from '@/lib/format';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { HeroText } from '@/components/ui/HeroText';
import { MediaFrame } from '@/components/content/MediaFrame';
import { EntryRow, EntryCard } from '@/components/content/EntryCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal, PhotoReveal, DrawLine } from '@/components/motion/Reveal';
import { Parallax } from '@/components/motion/Parallax';
import { JsonLd } from '@/components/seo/JsonLd';
import Image from 'next/image';

export async function generateMetadata({ params }: PageProps<'/[lang]/president'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  const p = getPresident();
  return buildMetadata(lang, {
    title: `${d.president.title} — ${lang === 'ar' ? p.name_ar : p.name}`,
    description: d.pages.presidentLead,
    path: '/president',
    image: p.portrait ? { src: p.portrait.src, alt: p.portrait.alt, width: p.portrait.width, height: p.portrait.height } : undefined,
  });
}

export default async function PresidentPage({ params }: PageProps<'/[lang]/president'>) {
  const { lang, d } = await resolveLocale(params);
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const p = getPresident();
  const name = lang === 'ar' ? p.name_ar : p.name;
  const activities = getAllEntries().filter((e) => e.collection === 'actualites').slice(0, 3);
  const speeches = getEntries('discours').slice(0, 4);
  const base = siteUrl();
  const bio = p.biographyHtml[lang] ?? (lang === 'ar' ? p.biographyHtml.fr : null);

  return (
    <>
      <section className="on-dark relative overflow-hidden bg-navy-950 text-ivory">
        <div aria-hidden className="colonnade absolute inset-0 opacity-60" />
        <div className="shell relative grid gap-12 pb-0 pt-40 md:pt-48 lg:grid-cols-12 lg:gap-10">
          <div className="pb-16 lg:col-span-6 lg:pb-28">
            <Breadcrumbs items={[home(lang, d), { label: d.nav.president, href: `/${lang}/president` }]} label={d.a11y.breadcrumb} />
            <div className="mt-14">
              <HeroText kicker={d.president.title} title={name} lead={d.president.role} size="xl" />
            </div>
          </div>
          <div className="relative lg:col-span-5 lg:col-start-8">
            <PhotoReveal className="lg:-mb-24">
              <MediaFrame image={p.portrait} locale={lang} ratio="aspect-[4/5]" sizes="(min-width:1024px) 40vw, 100vw" priority fallbackLabel={d.empty.portraitSlot} tone="dark" />
            </PhotoReveal>
          </div>
        </div>
        <div className="tricolor relative z-10 h-[3px]" aria-hidden><span /><span /><span /></div>
      </section>

      <section aria-labelledby="h-bio" className="py-24 md:py-32">
        <div className="shell grid gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="kicker"><span className="section-index text-base normal-case tracking-normal">01</span>{d.president.milestones}</p>
            </Reveal>
            <ol className="relative mt-10 space-y-10 border-s border-gold-500/50 ps-8">
              {p.milestones.map((m, i) => (
                <Reveal as="li" key={m.date} delay={i * 0.1} className="relative">
                  <span aria-hidden className="absolute -start-[2.33rem] top-2 size-2.5 rotate-45 bg-gold-500" />
                  <time dateTime={m.date} className="font-display text-2xl text-navy-950">{formatDate(m.date, lang)}</time>
                  <p className="mt-2 leading-relaxed text-muted">{m[lang]}</p>
                </Reveal>
              ))}
            </ol>
            {p.milestones.some((m) => !m.verified) && <p className="ui mt-8 text-[0.75rem] italic text-muted">* {d.president.verify}</p>}
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <Reveal>
              <p className="kicker"><span className="section-index text-base normal-case tracking-normal">02</span>{d.president.biography}</p>
              <h2 id="h-bio" className="display-md mt-5 text-navy-950">{name}</h2>
            </Reveal>
            <DrawLine className="my-10" />
            {bio ? (
              <div className="official-text" lang={!p.biographyHtml[lang] ? 'fr' : undefined} dangerouslySetInnerHTML={{ __html: bio }} />
            ) : (
              <EmptyState title={d.empty.slot} text={d.president.biographyPending} />
            )}
          </div>
        </div>
      </section>

      {p.secondaryPortrait && (
        <Parallax className="h-[60vh] min-h-96" strength={10}>
          <Image src={p.secondaryPortrait.src} alt={(lang === 'ar' && p.secondaryPortrait.alt_ar) || p.secondaryPortrait.alt} fill sizes="100vw" className="object-cover" />
        </Parallax>
      )}

      <section aria-labelledby="h-resp" className="on-dark bg-navy-950 py-24 text-ivory md:py-32">
        <div className="shell">
          <SectionHeader id="h-resp" tone="light" index="03" kicker={d.president.title} title={d.president.responsibilities} />
          <ul className="grid border-s border-t border-white/10 md:grid-cols-2 lg:grid-cols-3">
            {p.responsibilities[lang].map((r, i) => (
              <Reveal as="li" key={i} delay={(i % 3) * 0.08} className="border-b border-e border-white/10 bg-navy-950 p-8 md:p-10">
                <span aria-hidden className="font-display text-4xl italic text-gold-500/80">{String(i + 1).padStart(2, '0')}</span>
                <p className="mt-5 text-[1.05rem] leading-relaxed text-ivory/85">{r}</p>
              </Reveal>
            ))}
          </ul>
          {!p.responsibilities.verified && <p className="ui mt-8 text-[0.75rem] italic text-ivory/60">* {d.president.verify}</p>}
        </div>
      </section>

      <section className="py-24 md:py-32">
        <div className="shell grid gap-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeader index="04" kicker={d.nav.news} size="md" title={d.president.activities} link={{ href: `/${lang}/activites-presidentielles`, label: d.nav.activities }} />
            {activities.length ? (
              <div className="grid gap-12">{activities.map((e) => <EntryCard key={e.slug} e={e} locale={lang} d={d} sizes="(min-width:1024px) 45vw, 100vw" />)}</div>
            ) : <EmptyState compact title={d.empty.title} text={d.empty.news} />}
          </div>
          <div>
            <SectionHeader index="05" kicker={d.home.speechesKicker} size="md" title={d.president.speeches} link={{ href: `/${lang}/discours`, label: d.home.allSpeeches }} />
            {speeches.length ? speeches.map((e) => <EntryRow key={e.slug} e={e} locale={lang} d={d} />) : <EmptyState compact title={d.empty.title} text={d.empty.speeches} />}
          </div>
        </div>
      </section>

      <JsonLd
        nonce={nonce}
        data={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: p.name,
          alternateName: p.name_ar,
          jobTitle: d.president.role,
          nationality: { '@type': 'Country', name: d.state.republic },
          worksFor: { '@id': `${base}/#organisation` },
          url: `${base}/${lang}/president`,
          ...(p.portrait ? { image: `${base}${p.portrait.src}` } : {}),
        }}
      />
    </>
  );
}
