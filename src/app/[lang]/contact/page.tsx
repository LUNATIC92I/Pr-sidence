import type { Metadata } from 'next';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { getSite } from '@/lib/content';
import { PageHero } from '@/components/ui/PageHero';
import { ContactForm } from '@/components/forms/ContactForm';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/motion/Reveal';

export async function generateMetadata({ params }: PageProps<'/[lang]/contact'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.contact, description: d.pages.contactLead, path: '/contact' });
}

export default async function ContactPage({ params }: PageProps<'/[lang]/contact'>) {
  const { lang, d } = await resolveLocale(params);
  const site = getSite();
  const c = site.contact;
  const rows = [
    { icon: 'pin' as const, label: d.contact.address, value: c.address[lang] ?? c.address.fr },
    { icon: 'phone' as const, label: d.contact.phone, value: c.phone, href: c.phone ? `tel:${c.phone.replace(/\s/g, '')}` : undefined, ltr: true },
    { icon: 'mail' as const, label: d.contact.email, value: c.email, href: c.email ? `mailto:${c.email}` : undefined, ltr: true },
  ];
  return (
    <>
      <PageHero kicker={d.nav.contact} title={d.contact.title} lead={d.pages.contactLead} crumbs={[home(lang, d), { label: d.nav.contact, href: `/${lang}/contact` }]} crumbLabel={d.a11y.breadcrumb} />
      <section className="py-20 md:py-28">
        <div className="shell grid gap-16 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-4">
            <h2 className="kicker">{d.footer.contact}</h2>
            <dl className="mt-8 space-y-8">
              {rows.map((r) => (
                <div key={r.label} className="flex gap-5">
                  <span className="grid size-12 shrink-0 place-items-center border border-gold-500/60 text-gold-700"><Icon name={r.icon} /></span>
                  <div>
                    <dt className="ui text-[0.75rem] font-bold uppercase tracking-[0.14em] text-muted rtl:tracking-normal">{r.label}</dt>
                    <dd className="mt-1.5 text-[1.05rem] text-navy-950">
                      {r.value ? (r.href ? <a href={r.href} dir={r.ltr ? 'ltr' : undefined} className="link-reveal">{r.value}</a> : r.value) : <span className="text-[0.9rem] italic text-muted">{d.contact.pending}</span>}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
            <p className="lead mb-12">{d.contact.lead}</p>
            <ContactForm locale={lang} labels={{ ...d.contact.form, privacy: d.nav.privacy }} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
