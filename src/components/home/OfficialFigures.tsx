'use client';
import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

/** Compteur animé — à n'utiliser QUE pour des statistiques officielles vérifiées et sourcées. */
function Counter({ value, suffix, intl }: { value: number; suffix?: string; intl: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView || reduce) { setN(value); return; }
    const c = animate(0, value, { duration: 2, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(v) });
    return () => c.stop();
  }, [inView, value, reduce]);
  const fmt = new Intl.NumberFormat(intl, { maximumFractionDigits: Number.isInteger(value) ? 0 : 1 });
  return (
    <span ref={ref} aria-label={`${fmt.format(value)}${suffix ?? ''}`}>
      <span aria-hidden>{fmt.format(n)}{suffix}</span>
    </span>
  );
}

export function OfficialFigures({ items, intl }: { items: { value: number; suffix?: string; label: string; source: string }[]; intl: string }) {
  return (
    <dl className="grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((it) => (
        <div key={it.label} className="bg-navy-950 p-8">
          <dt className="ui text-[0.8rem] font-semibold text-ivory/70">{it.label}</dt>
          <dd className="mt-3 font-display text-6xl text-gold-400"><Counter value={it.value} suffix={it.suffix} intl={intl} /></dd>
          <dd className="ui mt-3 text-[0.7rem] text-ivory/50">{it.source}</dd>
        </div>
      ))}
    </dl>
  );
}
