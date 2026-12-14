'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { NavItem } from '@/lib/routes';
import { locales, localeRegistry, type Locale } from '@/lib/i18n/config';
import { BrandMark } from '@/components/ui/BrandMark';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useFocusTrap } from '@/components/ui/useFocusTrap';

interface Labels {
  republic: string; presidency: string; communiques: string; searchPlaceholder: string; searchSubmit: string;
  openMenu: string; closeMenu: string; openSearch: string; closeSearch: string; language: string; mainNav: string;
  newWindow: string; search: string; motto: string; home: string;
}

interface Props {
  locale: Locale;
  nav: NavItem[];
  today: string;
  socials: { network: string; label: string; url: string }[];
  logo: { src: string; alt: string; width: number; height: number } | null;
  labels: Labels;
}

function matches(pathname: string, h: string) {
  return pathname === h || pathname.startsWith(`${h}/`);
}
/** Une rubrique est active si l'URL lui appartient — sauf si une autre rubrique de premier niveau la revendique directement. */
function isActive(pathname: string, item: NavItem, nav: NavItem[]) {
  const ownedElsewhere = nav.some((n) => n !== item && !n.children && matches(pathname, n.href));
  if (ownedElsewhere) return false;
  if (item.children) return [item.href, ...item.children.map((c) => c.href)].some((h) => matches(pathname, h));
  return matches(pathname, item.href);
}

export function swapLocale(pathname: string, to: Locale) {
  const parts = pathname.split('/');
  parts[1] = to;
  return parts.join('/') || `/${to}`;
}

function LanguageSwitch({ locale, pathname, label, className = '' }: { locale: Locale; pathname: string; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={`flex items-center ${className}`}>
      <ul className="flex items-center">
        {locales.map((l, i) => (
          <li key={l} className="flex items-center">
            {i > 0 && <span aria-hidden className="mx-2.5 h-3 w-px bg-current opacity-30" />}
            <Link
              href={swapLocale(pathname, l)}
              hrefLang={localeRegistry[l].htmlLang}
              lang={localeRegistry[l].htmlLang}
              aria-current={l === locale ? 'true' : undefined}
              onClick={() => { document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`; }}
              className={`ui py-1 text-[0.75rem] font-bold tracking-wider transition-colors ${l === locale ? 'text-gold-500' : 'opacity-75 hover:opacity-100 hover:text-gold-400'}`}
            >
              {localeRegistry[l].label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteHeader({ locale, nav, today, socials, logo, labels }: Props) {
  const pathname = usePathname() || `/${locale}`;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navId = useId();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Ferme tout lors d'un changement de page
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setSearchOpen(false);
        setMenuOpen(false);
      }
      if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen || searchOpen ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; };
  }, [menuOpen, searchOpen]);

  const scheduleClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenDropdown(null), 160);
  }, []);
  const cancelClose = useCallback(() => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);

  const solid = scrolled || menuOpen;

  return (
    <>
      <header
        data-site-header
        className={`fixed inset-x-0 top-0 z-50 text-ivory transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          solid ? 'bg-navy-950/96 shadow-[0_12px_40px_-24px_rgb(0_0_0/0.7)] backdrop-blur-md' : 'bg-gradient-to-b from-navy-950/85 via-navy-950/40 to-transparent'
        }`}
      >
        {/* Barre institutionnelle supérieure */}
        <div
          className={`overflow-hidden border-b border-white/10 transition-[max-height,opacity] duration-500 ${scrolled ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'}`}
          aria-hidden={scrolled ? true : undefined}
          inert={scrolled ? true : undefined}
        >
          <div className="shell flex h-10 items-center justify-between gap-6 text-[0.75rem]">
            <p className="ui flex items-center gap-3 font-semibold tracking-wide">
              <span className="tricolor h-[3px] w-6" aria-hidden><span /><span /><span /></span>
              <span>{labels.republic}</span>
              <span aria-hidden className="hidden opacity-40 sm:inline">·</span>
              <span className="hidden opacity-80 sm:inline">{labels.presidency}</span>
              <span aria-hidden className="hidden opacity-40 xl:inline">·</span>
              <span className="hidden font-display text-[0.95rem] italic font-medium text-gold-400 xl:inline">{labels.motto}</span>
            </p>
            <div className="flex items-center gap-5">
              <time className="ui hidden capitalize opacity-80 md:block" suppressHydrationWarning>{today}</time>
              {socials.length > 0 && (
                <ul className="hidden items-center gap-3 md:flex">
                  {socials.map((s) => (
                    <li key={s.network}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} ${labels.newWindow}`} className="opacity-75 transition hover:text-gold-400 hover:opacity-100">
                        <Icon name={s.network as IconName} className="size-4" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <LanguageSwitch locale={locale} pathname={pathname} label={labels.language} />
            </div>
          </div>
        </div>

        {/* En-tête principal */}
        <div className={`shell flex items-center justify-between gap-6 transition-[height] duration-500 ${scrolled ? 'h-[4.25rem]' : 'h-[5.25rem]'}`}>
          <Link href={`/${locale}`} className="min-w-0 shrink" aria-label={`${labels.presidency} — ${labels.republic}`}>
            <BrandMark logo={logo} republic={labels.republic} presidency={labels.presidency} compact={scrolled} />
          </Link>

          <nav aria-label={labels.mainNav} className="hidden xl:block" id={navId}>
            <ul className="flex items-center">
              {nav.map((item) => {
                const active = isActive(pathname, item, nav);
                const open = openDropdown === item.href;
                return (
                  <li
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => { cancelClose(); if (item.children) setOpenDropdown(item.href); }}
                    onMouseLeave={scheduleClose}
                  >
                    {item.children ? (
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={`${navId}-${item.href}`}
                        onClick={() => setOpenDropdown(open ? null : item.href)}
                        className={`ui group relative flex items-center gap-1.5 px-4 py-3 text-[0.9rem] font-semibold transition-colors hover:text-gold-400 ${active ? 'text-gold-400' : ''}`}
                      >
                        {item.label}
                        <Icon name="chevron" className={`size-3.5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} strokeWidth={2} />
                        <span aria-hidden className={`absolute inset-x-4 bottom-1.5 h-px origin-center bg-gold-500 transition-transform duration-500 ${active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        aria-current={pathname === item.href ? 'page' : undefined}
                        className={`ui group relative block px-4 py-3 text-[0.9rem] font-semibold transition-colors hover:text-gold-400 ${active ? 'text-gold-400' : ''}`}
                      >
                        {item.label}
                        <span aria-hidden className={`absolute inset-x-4 bottom-1.5 h-px origin-center bg-gold-500 transition-transform duration-500 ${active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                      </Link>
                    )}
                    {item.children && (
                      <AnimatePresence>
                        {open && (
                          <motion.div
                            id={`${navId}-${item.href}`}
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.28 }}
                            className="absolute start-0 top-full w-80 pt-3"
                            onMouseEnter={cancelClose}
                          >
                            <ul className="border-t-2 border-gold-500 bg-paper py-3 text-navy-950 shadow-[0_30px_60px_-30px_rgb(7_29_54/0.55)]">
                              {item.children.map((c) => (
                                <li key={c.href}>
                                  <Link
                                    href={c.href}
                                    aria-current={pathname === c.href ? 'page' : undefined}
                                    className="ui group flex items-center justify-between gap-4 px-6 py-3 text-[0.9rem] font-semibold transition-colors hover:bg-navy-50 aria-[current=page]:text-gold-700"
                                  >
                                    {c.label}
                                    <Icon name="arrow" className="size-4 -translate-x-1 text-gold-700 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 rtl:-scale-x-100" />
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-0 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={labels.openSearch}
              aria-haspopup="dialog"
              className="grid size-11 place-items-center transition-colors hover:text-gold-400"
            >
              <Icon name="search" className="size-[1.3rem]" />
            </button>
            <Link href={`/${locale}/communiques`} className="btn btn-gold hidden !min-h-11 !px-5 !py-2.5 !text-[0.75rem] lg:inline-flex">
              {labels.communiques}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={labels.openMenu}
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              className="grid size-11 place-items-center transition-colors hover:text-gold-400 xl:hidden"
            >
              <Icon name="menu" className="size-6" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        nav={nav}
        locale={locale}
        pathname={pathname}
        labels={labels}
        socials={socials}
        logo={logo}
      />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} locale={locale} labels={labels} />
    </>
  );
}

function MobileMenu({
  open, onClose, nav, locale, pathname, labels, socials, logo,
}: {
  open: boolean; onClose: () => void; nav: NavItem[]; locale: Locale; pathname: string; labels: Labels;
  socials: Props['socials']; logo: Props['logo'];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  useFocusTrap(ref, open, onClose);
  const rtl = localeRegistry[locale].dir === 'rtl';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] xl:hidden">
          <motion.div className="absolute inset-0 bg-navy-950/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={ref}
            id="menu-mobile"
            role="dialog"
            aria-modal="true"
            aria-label={labels.mainNav}
            initial={{ x: rtl ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: rtl ? '-100%' : '100%' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col overflow-y-auto bg-navy-950 text-ivory"
          >
            <div className="tricolor" aria-hidden><span /><span /><span /></div>
            <div className="flex items-center justify-between px-6 py-5">
              <BrandMark logo={logo} republic={labels.republic} presidency={labels.presidency} compact />
              <button type="button" onClick={onClose} aria-label={labels.closeMenu} className="grid size-11 place-items-center hover:text-gold-400">
                <Icon name="close" className="size-6" />
              </button>
            </div>
            <form action={`/${locale}/recherche`} method="get" role="search" className="mx-6 mb-4 flex border-b border-white/25 focus-within:border-gold-500">
              <label htmlFor="m-search" className="sr-only">{labels.search}</label>
              <input id="m-search" name="q" type="search" placeholder={labels.searchPlaceholder} className="ui w-full bg-transparent py-3 text-[0.95rem] placeholder:text-ivory/50 focus:outline-none" />
              <button type="submit" aria-label={labels.searchSubmit} className="px-2 text-gold-500"><Icon name="search" /></button>
            </form>
            <nav aria-label={labels.mainNav} className="flex-1 px-6">
              <ul className="divide-y divide-white/10">
                {[{ label: labels.home, href: `/${locale}` }, ...nav].map((item, i) => (
                  <motion.li key={item.href} initial={{ opacity: 0, x: rtl ? -24 : 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.5 }}>
                    {item.children ? (
                      <>
                        <button
                          type="button"
                          aria-expanded={expanded === item.href}
                          onClick={() => setExpanded(expanded === item.href ? null : item.href)}
                          className="flex w-full items-center justify-between py-4 font-display text-[1.65rem] font-semibold"
                        >
                          {item.label}
                          <Icon name="chevron" className={`size-5 text-gold-500 transition-transform duration-300 ${expanded === item.href ? 'rotate-180' : ''}`} />
                        </button>
                        <AnimatePresence initial={false}>
                          {expanded === item.href && (
                            <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                              {item.children.map((c) => (
                                <li key={c.href}>
                                  <Link href={c.href} aria-current={pathname === c.href ? 'page' : undefined} className="ui flex items-center gap-3 py-2.5 ps-4 text-[0.95rem] text-ivory/80 hover:text-gold-400 aria-[current=page]:text-gold-400">
                                    <span aria-hidden className="h-px w-3 bg-gold-500" />
                                    {c.label}
                                  </Link>
                                </li>
                              ))}
                              <li className="h-3" />
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <Link href={item.href} aria-current={pathname === item.href ? 'page' : undefined} className="block py-4 font-display text-[1.65rem] font-semibold hover:text-gold-400 aria-[current=page]:text-gold-400">
                        {item.label}
                      </Link>
                    )}
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="space-y-6 border-t border-white/10 px-6 py-6">
              <Link href={`/${locale}/communiques`} className="btn btn-gold w-full">{labels.communiques}</Link>
              <div className="flex items-center justify-between">
                <LanguageSwitch locale={locale} pathname={pathname} label={labels.language} />
                {socials.length > 0 && (
                  <ul className="flex gap-4">
                    {socials.map((s) => (
                      <li key={s.network}>
                        <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} ${labels.newWindow}`} className="hover:text-gold-400"><Icon name={s.network as IconName} /></a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <p className="font-display text-lg italic text-gold-400">{labels.motto}</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function SearchDialog({ open, onClose, locale, labels }: { open: boolean; onClose: () => void; locale: Locale; labels: Labels }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={labels.search}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[70] flex flex-col bg-navy-950/97 text-ivory backdrop-blur-md"
        >
          <div className="shell flex justify-end pt-6">
            <button type="button" onClick={onClose} aria-label={labels.closeSearch} className="grid size-12 place-items-center hover:text-gold-400">
              <Icon name="close" className="size-7" />
            </button>
          </div>
          <motion.form
            action={`/${locale}/recherche`}
            method="get"
            role="search"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="shell mt-[12vh] max-w-5xl"
          >
            <label htmlFor="global-search" className="kicker kicker-light mb-6">{labels.search}</label>
            <div className="flex items-end gap-4 border-b border-white/30 pb-3 focus-within:border-gold-500">
              <input
                id="global-search"
                name="q"
                type="search"
                autoComplete="off"
                data-autofocus
                minLength={2}
                maxLength={120}
                required
                placeholder={labels.searchPlaceholder}
                className="w-full bg-transparent font-display text-[clamp(1.6rem,4vw,3.25rem)] leading-tight placeholder:text-ivory/35 focus:outline-none"
              />
              <button type="submit" className="btn btn-gold shrink-0">
                <span className="hidden sm:inline">{labels.searchSubmit}</span>
                <Icon name="search" className="size-5 sm:hidden" />
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
