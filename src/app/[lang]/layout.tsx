import type { Viewport } from 'next';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import '@/styles/globals.css';
import { isLocale, locales, localeRegistry } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { buildMetadata, organizationLd, websiteLd } from '@/lib/seo';
import { mainNav } from '@/lib/routes';
import { getSite } from '@/lib/content';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BackToTop } from '@/components/ui/BackToTop';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { JsonLd } from '@/components/seo/JsonLd';
import { formatToday } from '@/lib/format';
import { NavigationProgress } from '@/components/ui/NavigationProgress';

export const viewport: Viewport = {
  themeColor: '#071D36',
  width: 'device-width',
  initialScale: 1,
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildMetadata(lang, { path: '' });
}

export default async function LangLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const site = getSite();
  const reg = localeRegistry[lang];

  return (
    <html lang={reg.htmlLang} dir={reg.dir}>
      <body className="min-h-dvh flex flex-col">
        <a
          href="#contenu"
          className="ui sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[200] focus:bg-gold-500 focus:px-5 focus:py-3 focus:text-navy-950 focus:font-bold"
        >
          {d.a11y.skip}
        </a>
        <NavigationProgress />
        <MotionProvider>
          <SiteHeader
            locale={lang}
            nav={mainNav(lang, d)}
            today={formatToday(lang)}
            socials={site.socials.filter((s) => s.url) as { network: string; label: string; url: string }[]}
            logo={site.logo}
            labels={{
              republic: d.state.republic,
              presidency: d.state.presidency,
              communiques: d.header.communiquesCta,
              searchPlaceholder: d.header.searchPlaceholder,
              searchSubmit: d.header.searchSubmit,
              openMenu: d.a11y.openMenu,
              closeMenu: d.a11y.closeMenu,
              openSearch: d.a11y.openSearch,
              closeSearch: d.a11y.closeSearch,
              language: d.a11y.language,
              mainNav: d.a11y.mainNav,
              newWindow: d.a11y.newWindow,
              search: d.nav.search,
              motto: d.state.motto,
              home: d.nav.home,
            }}
          />
          <main id="contenu" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter locale={lang} />
          <BackToTop label={d.a11y.backToTop} />
        </MotionProvider>
        <JsonLd data={[organizationLd(lang), websiteLd(lang)]} nonce={nonce} />
      </body>
    </html>
  );
}
