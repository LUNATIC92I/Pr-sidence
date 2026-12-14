import type { Metadata } from 'next';
import Link from 'next/link';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { getPresidence } from '@/lib/content';
import { PageHero } from '@/components/ui/PageHero';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal, DrawLine } from '@/components/motion/Reveal';
import { Icon } from '@/components/ui/Icon';

export async function generateMetadata({ params }: PageProps<'/[lang]/presidence'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.presentation, description: d.pages.presidenceLead, path: '/presidence' });
}

export default async function PresidencePage({ params }: PageProps<'/[lang]/presidence'>) {
  const { lang, d } = await resolveLocale(params);
  const p = getPresidence();
  const html = p.presentationHtml[lang] ?? (lang === 'ar' ? p.presentationHtml.fr : null);
  const l = `/${lang}`;
  const links = [
    { href: `${l}/president`, label: d.nav.biography, text: d.pages.presidentLead },
    { href: `${l}/presidence/organisation`, label: d.nav.organisation, text: d.pages.organisationLead },
    { href: `${l}/conseil-des-ministres`, label: d.nav.council, text: d.themes['conseil-des-ministres'].lead },
    { href: `${l}/documents`, label: d.nav.documents, text: d.pages.documentsLead },
  ];
  return (
    <>
      <PageHero variant="monumental" index="I" kicker={d.nav.presidency} title={d.state.presidency} lead={d.pages.presidenceLead} crumbs={[home(lang, d), { label: d.nav.presentation, href: `${l}/presidence` }]} crumbLabel={d.a11y.breadcrumb} />
      <section className="py-24 md:py-32">
        <div className="shell grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="kicker">{d.nav.presentation}</p>
              <p className="mt-8 font-display text-4xl italic leading-tight text-navy-950">{d.state.motto}</p>
              <p className="ui mt-3 text-[0.8rem] text-muted">{d.state.mottoLabel} — {d.state.republic}</p>
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            {html ? (
              <div className="official-text" lang={!p.presentationHtml[lang] ? 'fr' : undefined} dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <EmptyState title={d.empty.slot} text={d.pages.presentationPending} />
            )}
            {(p.mission[lang] ?? p.mission.fr) && (
              <>
                <DrawLine className="my-12" />
                <h2 className="display-md text-navy-950">{d.pages.mission}</h2>
                <p className="mt-6 text-[1.1rem] leading-relaxed text-muted">{p.mission[lang] ?? p.mission.fr}</p>
              </>
            )}
          </div>
        </div>
      </section>
      <section className="border-t border-line bg-paper py-20">
        <div className="shell"><ul className="grid border-s border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {links.map((lk, i) => (
            <Reveal as="li" key={lk.href} delay={i * 0.07} className="group relative border-b border-e border-line bg-paper p-8 transition-colors duration-500 hover:bg-navy-950 hover:text-ivory">
              <span aria-hidden className="font-display text-3xl italic text-gold-700 group-hover:text-gold-400">{String(i + 1).padStart(2, '0')}</span>
              <h2 className="mt-6 font-display text-2xl">
                <Link href={lk.href} className="after:absolute after:inset-0">{lk.label}</Link>
              </h2>
              <p className="mt-3 text-[0.92rem] leading-relaxed text-muted group-hover:text-ivory/70">{lk.text}</p>
              <Icon name="arrow" className="mt-6 size-5 text-gold-700 transition-transform duration-500 group-hover:translate-x-2 group-hover:text-gold-400 rtl:-scale-x-100" />
            </Reveal>
          ))}
        </ul></div>
      </section>
    </>
  );
}
