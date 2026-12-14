import type { Metadata } from 'next';
import Link from 'next/link';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { mainNav, staticPages } from '@/lib/routes';
import { PageHero } from '@/components/ui/PageHero';

export async function generateMetadata({ params }: PageProps<'/[lang]/plan-du-site'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.sitemap, description: d.pages.sitemapLead, path: '/plan-du-site' });
}

export default async function Page({ params }: PageProps<'/[lang]/plan-du-site'>) {
  const { lang, d } = await resolveLocale(params);
  const nav = mainNav(lang, d);
  const inNav = new Set(nav.flatMap((n) => [n.href, ...(n.children?.map((c) => c.href) ?? [])]));
  const others = staticPages(lang, d).filter((p) => !inNav.has(p.href));
  return (
    <>
      <PageHero kicker={d.nav.presidency} title={d.nav.sitemap} lead={d.pages.sitemapLead} crumbs={[home(lang, d), { label: d.nav.sitemap, href: `/${lang}/plan-du-site` }]} crumbLabel={d.a11y.breadcrumb} />
      <div className="shell grid gap-12 py-20 sm:grid-cols-2 lg:grid-cols-3">
        {nav.map((n) => (
          <section key={n.href}>
            <h2 className="font-display text-3xl text-navy-950"><Link href={n.href} className="link-reveal">{n.label}</Link></h2>
            {n.children && (
              <ul className="mt-5 space-y-2.5 border-s border-gold-500/50 ps-5">
                {n.children.map((c) => <li key={c.href}><Link href={c.href} className="ui link-reveal text-muted hover:text-navy-950">{c.label}</Link></li>)}
              </ul>
            )}
          </section>
        ))}
        <section>
          <h2 className="font-display text-3xl text-navy-950">{d.nav.home}</h2>
          <ul className="mt-5 space-y-2.5 border-s border-gold-500/50 ps-5">
            {others.map((p) => <li key={p.href}><Link href={p.href} className="ui link-reveal text-muted hover:text-navy-950">{p.label}</Link></li>)}
          </ul>
        </section>
      </div>
    </>
  );
}
