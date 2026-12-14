import Link from 'next/link';
import { Icon } from './Icon';
import { Reveal, DrawLine } from '@/components/motion/Reveal';

export function SectionHeader({
  index, kicker, title, link, tone = 'dark', id, size = 'lg',
}: { index?: string; kicker: string; title: string; link?: { href: string; label: string }; tone?: 'dark' | 'light'; id?: string; size?: 'lg' | 'md' }) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <div className={`flex flex-col gap-6 ${size === 'md' ? 'xl:flex-row' : 'md:flex-row'} md:items-end md:justify-between`}>
        <div className="max-w-3xl">
          <p className={`kicker ${tone === 'light' ? 'kicker-light' : ''}`}>
            {index && <span className="section-index text-base normal-case tracking-normal">{index}</span>}
            {kicker}
          </p>
          <h2 id={id} className={`${size === 'md' ? 'display-md' : 'display-lg'} mt-5 ${tone === 'light' ? 'text-ivory' : 'text-navy-950'}`}>{title}</h2>
        </div>
        {link && (
          <Link href={link.href} className={`ui group inline-flex shrink-0 items-center gap-3 text-[0.8rem] font-bold uppercase tracking-[0.14em] rtl:tracking-normal ${tone === 'light' ? 'text-gold-400' : 'text-navy-950'}`}>
            <span className="link-reveal">{link.label}</span>
            <Icon name="arrow" className="size-4 transition-transform duration-500 group-hover:translate-x-1.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-1.5" />
          </Link>
        )}
      </div>
      <DrawLine className="mt-8" />
    </Reveal>
  );
}
