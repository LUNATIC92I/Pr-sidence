import type { Dictionary } from '@/lib/i18n/dictionaries';
import { Icon } from './Icon';

export function NotFoundView({ d, lang, LinkComp }: { d: Dictionary; lang: string; LinkComp: React.ElementType }) {
  return (
    <section className="on-dark relative flex min-h-[88vh] items-center overflow-hidden bg-navy-950 text-ivory">
      <div aria-hidden className="colonnade absolute inset-0 opacity-60" />
      <span aria-hidden className="pointer-events-none absolute -end-10 bottom-0 select-none font-display text-[clamp(14rem,34vw,32rem)] font-semibold leading-[0.8] text-white/[0.04]">404</span>
      <div className="shell relative pb-20 pt-40">
        <p className="kicker kicker-light">{d.notFound.code}</p>
        <h1 className="display-lg mt-6 max-w-3xl">{d.notFound.title}</h1>
        <p className="lead mt-6 max-w-2xl">{d.notFound.lead}</p>
        <form action={`/${lang}/recherche`} method="get" role="search" className="mt-10 flex max-w-2xl items-end gap-4 border-b border-white/30 pb-2 focus-within:border-gold-500">
          <label htmlFor="nf-q" className="sr-only">{d.nav.search}</label>
          <input id="nf-q" name="q" type="search" minLength={2} required placeholder={d.header.searchPlaceholder} className="w-full bg-transparent py-2 text-lg placeholder:text-ivory/45 focus:outline-none" />
          <button type="submit" aria-label={d.header.searchSubmit} className="p-2 text-gold-500 hover:text-gold-400"><Icon name="search" /></button>
        </form>
        <LinkComp href={`/${lang}`} className="btn btn-gold mt-12">{d.notFound.home}<Icon name="arrow" className="btn-arrow size-4" /></LinkComp>
      </div>
      <div className="tricolor absolute inset-x-0 bottom-0 h-[3px]" aria-hidden><span /><span /><span /></div>
    </section>
  );
}
