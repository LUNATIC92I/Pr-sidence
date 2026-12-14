'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Icon } from '@/components/ui/Icon';

interface HeroImage { src: string; alt: string; width: number; height: number; credit?: string }

export function HomeHero({
  image, locale, labels,
}: {
  image: HeroImage | null;
  locale: string;
  labels: { republic: string; presidency: string; motto: string; mottoLabel: string; welcome: string; ctaActions: string; ctaSpeeches: string; scroll: string; slot: string; slotHint: string };
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const ease = [0.22, 1, 0.36, 1] as const;
  const appear = (delay: number, y = 24) => ({
    initial: reduce ? false : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1, delay, ease },
  });

  return (
    <section ref={ref} className="on-dark relative isolate min-h-[100svh] overflow-hidden bg-navy-950 text-ivory" aria-labelledby="hero-title">
      {/* Visuel : photographie officielle (ou emplacement identifié) */}
      <div className="absolute inset-0 lg:start-[42%]">
        <motion.div style={reduce ? undefined : { y: imgY, scale: imgScale }} className="absolute inset-0">
          {image ? (
            <Image src={image.src} alt={image.alt} fill priority sizes="(min-width:1024px) 58vw, 100vw" className="object-cover object-[50%_20%]" />
          ) : (
            <div className="slot absolute inset-0 grid place-items-center">
              <div className="hidden flex-col items-center gap-4 px-8 text-center lg:flex">
                <span className="block h-16 w-px bg-gold-500/60" aria-hidden />
                <p className="font-display text-2xl text-ivory/85 lg:text-3xl">{labels.slot}</p>
                <p className="ui text-[0.7rem] font-bold uppercase tracking-[0.24em] text-gold-400 rtl:tracking-normal">{labels.slotHint}</p>
              </div>
            </div>
          )}
        </motion.div>
        {/* Voiles de lisibilité */}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-navy-950/40 lg:via-transparent" />
        <div aria-hidden className="absolute inset-y-0 start-0 hidden w-2/5 bg-gradient-to-r from-navy-950 to-transparent lg:block rtl:bg-gradient-to-l" />
        {/* Révélation du visuel au chargement */}
        {!reduce && (
          <motion.div
            aria-hidden
            className="absolute inset-0 origin-[var(--o)] bg-navy-950 [--o:right] rtl:[--o:left]"
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: 1.4, delay: 0.25, ease: [0.76, 0, 0.24, 1] }}
          />
        )}
      </div>

      {/* Sceau linéaire : cercles concentriques en filet d'or */}
      <div aria-hidden className="pointer-events-none absolute start-[-14rem] top-1/2 -translate-y-1/2">
        {[44, 34, 24].map((s, i) => (
          <motion.span
            key={s}
            className="absolute start-0 top-1/2 block -translate-y-1/2 rounded-full border border-gold-500/20"
            style={{ width: `${s}rem`, height: `${s}rem`, insetInlineStart: `${(44 - s) / 2}rem` }}
            initial={reduce ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2, delay: 0.4 + i * 0.2, ease }}
          />
        ))}
      </div>

      {/* Composition éditoriale */}
      <motion.div style={reduce ? undefined : { y: textY, opacity: fade }} className="shell relative z-10 flex min-h-[100svh] flex-col justify-end pb-28 pt-44 lg:justify-center lg:pb-24">
        <div className="max-w-2xl lg:max-w-[46%]">
          <motion.p {...appear(0.5, 12)} className="kicker kicker-light">
            {labels.republic}
          </motion.p>
          <h1 id="hero-title" className="display-xl mt-7 text-shadow-soft">
            {[labels.presidency.split(' ')[0], labels.presidency.split(' ').slice(1).join(' ')].map((line, i) => (
              <span key={i} className="block overflow-hidden pb-[0.06em]">
                <motion.span className="block" initial={reduce ? false : { y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1.2, delay: 0.65 + i * 0.14, ease }}>
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.div {...appear(1.05, 10)} className="mt-8 flex items-center gap-5">
            <span aria-hidden className="h-px w-14 bg-gold-500" />
            <p className="font-display text-[1.7rem] italic text-gold-400 md:text-3xl">
              <span className="sr-only">{labels.mottoLabel} : </span>
              {labels.motto}
            </p>
          </motion.div>
          <motion.p {...appear(1.2)} className="lead mt-8 max-w-xl">
            {labels.welcome}
          </motion.p>
          <motion.div {...appear(1.35)} className="mt-11 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href={`/${locale}/activites-presidentielles`} className="btn btn-gold">
              {labels.ctaActions}
              <Icon name="arrow" className="btn-arrow size-4" />
            </Link>
            <Link href={`/${locale}/discours`} className="btn btn-outline-light">
              {labels.ctaSpeeches}
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Indicateur de défilement */}
      <motion.a
        href="#actualites"
        {...appear(1.8, 0)}
        className="ui absolute bottom-8 start-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 text-[0.68rem] font-bold uppercase tracking-[0.3em] text-ivory/70 hover:text-gold-400 md:flex rtl:translate-x-1/2 rtl:tracking-normal"
      >
        {labels.scroll}
        <span className="relative block h-12 w-px overflow-hidden bg-white/20">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_ease-in-out_infinite] bg-gold-500" />
        </span>
      </motion.a>
      {image?.credit && <p className="ui absolute bottom-3 end-4 z-10 text-[0.65rem] text-ivory/50">© {image.credit}</p>}
      <div className="tricolor absolute inset-x-0 bottom-0 z-10 h-[3px]" aria-hidden><span /><span /><span /></div>
    </section>
  );
}
