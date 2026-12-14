'use client';
import { motion, useReducedMotion } from 'framer-motion';

/** Composition titre animée : surtitre, titre révélé ligne à ligne, chapeau. */
export function HeroText({
  kicker, title, lead, index, className = '', size = 'lg', centered = false,
}: { kicker: string; title: string; lead?: string; index?: string; className?: string; size?: 'lg' | 'xl'; centered?: boolean }) {
  const reduce = useReducedMotion();
  const init = (y: number) => (reduce ? false : { opacity: 0, y });
  return (
    <div className={className}>
      <motion.p initial={init(12)} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className={`kicker ${centered ? 'justify-center' : ''}`}>
        {index && <span className="section-index text-base normal-case tracking-normal">{index}</span>}
        {kicker}
      </motion.p>
      <h1 className={`mt-6 ${size === 'xl' ? 'display-xl' : 'display-lg'} text-ivory`}>
        <span className="block overflow-hidden pb-[0.08em]">
          <motion.span className="block" initial={reduce ? false : { y: '105%' }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}>
            {title}
          </motion.span>
        </span>
      </h1>
      {lead && (
        <motion.p initial={init(16)} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5 }} className={`lead mt-7 max-w-2xl ${centered ? 'mx-auto' : ''}`}>
          {lead}
        </motion.p>
      )}
    </div>
  );
}
