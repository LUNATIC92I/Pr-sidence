import Link from 'next/link';
import type { Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getSite } from '@/lib/content';
import { BrandMark } from '@/components/ui/BrandMark';
import { Icon, type IconName } from '@/components/ui/Icon';

export function SiteFooter({ locale }: { locale: Locale }) {
  const d = getDictionary(locale);
  const site = getSite();
  const l = `/${locale}`;
  const socials = site.socials.filter((s) => s.url);
  const year = new Date().getFullYear();

  const cols = [
    {
      title: d.footer.links,
      links: [
        { href: `${l}/president`, label: d.nav.president },
        { href: `${l}/presidence`, label: d.nav.presentation },
        { href: `${l}/presidence/organisation`, label: d.nav.organisation },
        { href: `${l}/activites-presidentielles`, label: d.nav.activities },
        { href: `${l}/deplacements-officiels`, label: d.nav.travels },
        { href: `${l}/cooperation-internationale`, label: d.nav.cooperation },
      ],
    },
    {
      title: d.footer.publications,
      links: [
        { href: `${l}/actualites`, label: d.nav.news },
        { href: `${l}/discours`, label: d.nav.speechesLong },
        { href: `${l}/communiques`, label: d.nav.communiquesLong },
        { href: `${l}/conseil-des-ministres`, label: d.nav.council },
        { href: `${l}/galerie`, label: d.nav.gallery },
        { href: `${l}/documents`, label: d.nav.documents },
        { href: `${l}/archives`, label: d.nav.archives },
      ],
    },
  ];

  return (
    <footer data-site-footer className="on-dark relative mt-auto bg-navy-950 text-ivory">
      <div className="tricolor" aria-hidden><span /><span /><span /></div>
      <div className="colonnade">
        <div className="shell grid gap-14 py-20 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Link href={l} className="inline-block" aria-label={d.meta.siteName}>
              <BrandMark logo={site.logo} republic={d.state.republic} presidency={d.state.presidency} />
            </Link>
            <p className="mt-8 max-w-sm text-[0.95rem] leading-relaxed text-ivory/70">{d.footer.about}</p>
            <p className="mt-8 font-display text-2xl italic text-gold-400">
              <span className="sr-only">{d.state.mottoLabel} : </span>
              {d.state.motto}
            </p>
          </div>

          <nav aria-label={d.a11y.footerNav} className="grid gap-10 sm:grid-cols-2 lg:col-span-5">
            {cols.map((col) => (
              <div key={col.title}>
                <h2 className="kicker">{col.title}</h2>
                <ul className="mt-6 space-y-3">
                  {col.links.map((lk) => (
                    <li key={lk.href}>
                      <Link href={lk.href} className="ui link-reveal text-[0.95rem] text-ivory/80 hover:text-ivory">{lk.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="space-y-10 lg:col-span-3">
            <div>
              <h2 className="kicker">{d.footer.contact}</h2>
              <address className="mt-6 space-y-3 text-[0.95rem] not-italic text-ivory/80">
                <p className="flex gap-3"><Icon name="pin" className="mt-0.5 size-5 shrink-0 text-gold-500" />{site.contact.address[locale] ?? site.contact.address.fr}</p>
                {site.contact.phone && (
                  <p className="flex gap-3"><Icon name="phone" className="mt-0.5 size-5 shrink-0 text-gold-500" /><a dir="ltr" href={`tel:${site.contact.phone.replace(/\s/g, '')}`} className="link-reveal">{site.contact.phone}</a></p>
                )}
                {site.contact.email && (
                  <p className="flex gap-3"><Icon name="mail" className="mt-0.5 size-5 shrink-0 text-gold-500" /><a href={`mailto:${site.contact.email}`} className="link-reveal">{site.contact.email}</a></p>
                )}
                <p><Link href={`${l}/contact`} className="ui inline-flex items-center gap-2 font-semibold text-gold-400 hover:text-gold-500">{d.nav.contact}<Icon name="arrow" className="size-4 rtl:-scale-x-100" /></Link></p>
              </address>
            </div>
            <div>
              <h2 className="kicker">{d.footer.institutions}</h2>
              <ul className="mt-6 space-y-2.5 text-[0.95rem] text-ivory/80">
                {site.institutions.map((inst) => (
                  <li key={inst.fr}>
                    {inst.url ? (
                      <a href={inst.url} target="_blank" rel="noopener noreferrer" className="link-reveal hover:text-ivory">{inst[locale]}<span className="sr-only"> {d.a11y.newWindow}</span></a>
                    ) : (
                      <span>{inst[locale]}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            {socials.length > 0 && (
              <div>
                <h2 className="kicker">{d.footer.follow}</h2>
                <ul className="mt-6 flex gap-3">
                  {socials.map((s) => (
                    <li key={s.network}>
                      <a href={s.url!} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} ${d.a11y.newWindow}`} className="grid size-11 place-items-center border border-white/20 transition hover:border-gold-500 hover:text-gold-400">
                        <Icon name={s.network as IconName} className="size-[1.1rem]" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="shell flex flex-col gap-4 py-6 text-[0.8125rem] text-ivory/60 md:flex-row md:items-center md:justify-between">
          <p className="ui">© {year} {d.footer.rights}</p>
          <ul className="ui flex flex-wrap gap-x-6 gap-y-2">
            {[
              { href: `${l}/mentions-legales`, label: d.nav.legal },
              { href: `${l}/confidentialite`, label: d.nav.privacy },
              { href: `${l}/accessibilite`, label: d.nav.accessibility },
              { href: `${l}/plan-du-site`, label: d.nav.sitemap },
            ].map((lk) => (
              <li key={lk.href}><Link href={lk.href} className="link-reveal hover:text-ivory">{lk.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
