import { Breadcrumbs, type Crumb } from './Breadcrumbs';
import { HeroText } from './HeroText';

/**
 * Bandeau d'ouverture des pages intérieures (fond bleu présidentiel, filets d'or).
 * `variant` permet à chaque rubrique d'avoir sa propre composition.
 */
export async function PageHero({
  kicker,
  title,
  lead,
  crumbs,
  crumbLabel,
  variant = 'standard',
  aside,
  index,
}: {
  kicker: string;
  title: string;
  lead?: string;
  crumbs: Crumb[];
  crumbLabel: string;
  variant?: 'standard' | 'split' | 'centered' | 'monumental';
  aside?: React.ReactNode;
  index?: string;
}) {
  const centered = variant === 'centered';
  return (
    <section className="on-dark relative overflow-hidden bg-navy-950 text-ivory">
      <div aria-hidden className="colonnade pointer-events-none absolute inset-0 opacity-70" />
      <div aria-hidden className="pointer-events-none absolute -end-40 -top-40 size-[38rem] rounded-full border border-gold-500/15" />
      <div aria-hidden className="pointer-events-none absolute -end-20 -top-20 size-[26rem] rounded-full border border-gold-500/10" />
      <div className={`shell relative pb-16 pt-40 md:pb-20 md:pt-48 ${variant === 'monumental' ? 'lg:pb-28 lg:pt-56' : ''}`}>
        <div className={centered ? 'mx-auto text-center [&_nav_ol]:justify-center' : ''}>
          <Breadcrumbs items={crumbs} label={crumbLabel} />
        </div>
        <div className={`mt-12 grid gap-10 ${variant === 'split' && aside ? 'lg:grid-cols-12 lg:items-end' : ''}`}>
          <HeroText
            className={variant === 'split' && aside ? 'lg:col-span-7' : centered ? 'mx-auto max-w-4xl text-center' : 'max-w-4xl'}
            kicker={kicker}
            title={title}
            lead={lead}
            index={index}
            size={variant === 'monumental' ? 'xl' : 'lg'}
            centered={centered}
          />
          {variant === 'split' && aside && <div className="lg:col-span-4 lg:col-start-9">{aside}</div>}
        </div>
      </div>
      <div className="tricolor h-[3px] opacity-90" aria-hidden><span /><span /><span /></div>
    </section>
  );
}
