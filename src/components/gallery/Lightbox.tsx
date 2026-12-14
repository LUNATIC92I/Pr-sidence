'use client';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '@/components/ui/Icon';
import { useFocusTrap } from '@/components/ui/useFocusTrap';

export interface LightboxPhoto { src: string; alt: string; width: number; height: number; caption?: string; credit?: string }

interface Labels { close: string; previous: string; next: string; of: string; photo: string; expand: string }

/** Mosaïque éditoriale + visionneuse plein écran (clavier, balayage tactile, focus piégé). */
export function PhotoMosaic({ photos, labels, dir }: { photos: LightboxPhoto[]; labels: Labels; dir: 'ltr' | 'rtl' }) {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <>
      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
        {photos.map((p, i) => (
          <motion.li
            key={p.src}
            className="break-inside-avoid"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{ duration: 0.8, delay: (i % 3) * 0.08 }}
          >
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block w-full overflow-hidden bg-navy-100 text-start"
              aria-label={`${labels.expand} : ${p.alt}`}
            >
              <Image
                src={p.src}
                alt={p.alt}
                width={p.width}
                height={p.height}
                sizes="(min-width:1024px) 30vw, (min-width:640px) 50vw, 100vw"
                className="h-auto w-full transition-transform duration-[1.2s] ease-[var(--ease-state)] group-hover:scale-[1.04]"
              />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/0 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
              <span aria-hidden className="absolute end-4 top-4 grid size-10 place-items-center bg-ivory/90 text-navy-950 opacity-0 transition-all duration-500 group-hover:opacity-100">
                <Icon name="expand" className="size-4" />
              </span>
              {p.caption && (
                <span aria-hidden className="absolute inset-x-0 bottom-0 translate-y-3 p-5 text-[0.9rem] text-ivory opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  {p.caption}
                </span>
              )}
            </button>
          </motion.li>
        ))}
      </ul>
      <Lightbox photos={photos} index={index} onChange={setIndex} labels={labels} dir={dir} />
    </>
  );
}

export function Lightbox({ photos, index, onChange, labels, dir }: { photos: LightboxPhoto[]; index: number | null; onChange: (i: number | null) => void; labels: Labels; dir: 'ltr' | 'rtl' }) {
  const ref = useRef<HTMLDivElement>(null);
  const open = index !== null;
  const close = useCallback(() => onChange(null), [onChange]);
  useFocusTrap(ref, open, close);
  const [direction, setDirection] = useState(1);
  const touch = useRef<number | null>(null);

  const go = useCallback(
    (delta: number) => {
      if (index === null) return;
      setDirection(delta);
      onChange((index + delta + photos.length) % photos.length);
    },
    [index, onChange, photos.length],
  );

  useEffect(() => {
    if (!open) return;
    const rtl = dir === 'rtl';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(rtl ? -1 : 1);
      if (e.key === 'ArrowLeft') go(rtl ? 1 : -1);
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [open, go, dir]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const photo = index !== null ? photos[index] : null;
  const btn = 'grid size-12 place-items-center border border-white/25 text-ivory transition hover:border-gold-500 hover:text-gold-400';

  if (!mounted) return null;
  // Rendu dans <body> : la visionneuse passe au-dessus de l'en-tête quel que soit le contexte d'empilement.
  return createPortal(
    <AnimatePresence>
      {photo && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={photo.alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex flex-col bg-navy-950/97 text-ivory"
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touch.current === null) return;
            const dx = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(dx) > 50) go((dx < 0 ? 1 : -1) * (dir === 'rtl' ? -1 : 1));
            touch.current = null;
          }}
        >
          <div className="flex items-center justify-between px-5 py-4 md:px-8">
            <p className="ui text-[0.85rem] font-semibold" aria-live="polite">
              {labels.photo} {index! + 1} {labels.of} {photos.length}
            </p>
            <button type="button" onClick={close} className={btn} aria-label={labels.close}><Icon name="close" className="size-6" /></button>
          </div>
          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 md:px-24">
            <AnimatePresence mode="popLayout" custom={direction} initial={false}>
              <motion.div
                key={photo.src}
                custom={direction}
                initial={{ opacity: 0, x: direction * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -60 }}
                transition={{ duration: 0.45 }}
                className="relative h-full max-h-[78vh] w-full"
              >
                <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-contain" priority />
              </motion.div>
            </AnimatePresence>
            {photos.length > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} className={`${btn} absolute start-3 top-1/2 -translate-y-1/2 bg-navy-950/60 md:start-8`} aria-label={labels.previous}>
                  <Icon name="prev" className="size-5 rtl:-scale-x-100" />
                </button>
                <button type="button" onClick={() => go(1)} className={`${btn} absolute end-3 top-1/2 -translate-y-1/2 bg-navy-950/60 md:end-8`} aria-label={labels.next}>
                  <Icon name="next" className="size-5 rtl:-scale-x-100" />
                </button>
              </>
            )}
          </div>
          <div className="mx-auto w-full max-w-4xl px-6 py-6 text-center">
            {photo.caption && <p className="font-display text-xl leading-snug">{photo.caption}</p>}
            {photo.credit && <p className="ui mt-2 text-[0.75rem] uppercase tracking-[0.16em] text-ivory/60">© {photo.credit}</p>}
          </div>
          {/* Préchargement des voisines */}
          <div className="hidden" aria-hidden>
            {[1, -1].map((delta) => {
              const n = photos[(index! + delta + photos.length) % photos.length];
              return n && n.src !== photo.src ? <Image key={delta} src={n.src} alt="" width={n.width} height={n.height} sizes="100vw" /> : null;
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
