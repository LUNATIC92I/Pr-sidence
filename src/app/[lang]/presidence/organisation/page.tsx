import type { Metadata } from 'next';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { getPresidence, getPresident } from '@/lib/content';
import { PageHero } from '@/components/ui/PageHero';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal } from '@/components/motion/Reveal';

export async function generateMetadata({ params }: PageProps<'/[lang]/presidence/organisation'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.organisation, description: d.pages.organisationLead, path: '/presidence/organisation' });
}

export default async function OrganisationPage({ params }: PageProps<'/[lang]/presidence/organisation'>) {
  const { lang, d } = await resolveLocale(params);
  const { organisation } = getPresidence();
  const president = getPresident();
  return (
    <>
      <PageHero
        kicker={d.nav.presidency}
        title={d.nav.organisation}
        lead={d.pages.organisationLead}
        crumbs={[home(lang, d), { label: d.nav.presentation, href: `/${lang}/presidence` }, { label: d.nav.organisation, href: `/${lang}/presidence/organisation` }]}
        crumbLabel={d.a11y.breadcrumb}
      />
      <section className="py-24 md:py-32">
        <div className="shell">
          {/* Sommet de l'organigramme : le Chef de l'État */}
          <Reveal className="mx-auto max-w-xl border-t-2 border-gold-500 bg-navy-950 p-8 text-center text-ivory">
            <p className="ui text-[0.72rem] font-bold uppercase tracking-[0.18em] text-gold-400 rtl:tracking-normal">{d.president.role}</p>
            <p className="mt-3 font-display text-3xl">{lang === 'ar' ? president.name_ar : president.name}</p>
          </Reveal>
          <div aria-hidden className="mx-auto h-16 w-px bg-gold-500/60" />
          {organisation.length === 0 ? (
            <EmptyState title={d.empty.slot} text={d.pages.organisationPending} />
          ) : (
            <ul className="grid gap-px border-t border-gold-500/60 bg-line sm:grid-cols-2 lg:grid-cols-3">
              {organisation.map((o, i) => (
                <Reveal as="li" key={o.fr} delay={(i % 3) * 0.07} className="bg-paper p-8">
                  <h2 className="font-display text-2xl text-navy-950">{lang === 'ar' ? o.ar : o.fr}</h2>
                  {(lang === 'ar' ? o.description_ar : o.description_fr) && (
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{lang === 'ar' ? o.description_ar : o.description_fr}</p>
                  )}
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
