'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll } from 'framer-motion';
import { Icon } from './Icon';

export function BackToTop({ label }: { label: string }) {
  const [visible, setVisible] = useState(false);
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label={label}
          title={label}
          onClick={() => {
            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
            document.getElementById('contenu')?.focus({ preventScroll: true });
          }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.4 }}
          className="no-print group fixed bottom-5 end-5 z-40 grid size-13 place-items-center bg-navy-950 text-ivory shadow-[0_10px_30px_-10px_rgb(7_29_54/0.6)] hover:bg-navy-800 md:bottom-8 md:end-8"
        >
          <svg className="absolute inset-0 size-full -rotate-90" viewBox="0 0 52 52" aria-hidden>
            <motion.rect x="1" y="1" width="50" height="50" fill="none" stroke="var(--color-gold-500)" strokeWidth="1.5" pathLength={1} style={{ pathLength: scrollYProgress }} />
          </svg>
          <Icon name="arrow-up" className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
