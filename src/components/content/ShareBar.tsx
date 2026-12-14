'use client';
import { useEffect, useState } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';

export function ShareBar({ title, path, labels }: { title: string; path: string; labels: { share: string; copyLink: string; linkCopied: string; email: string; print: string; newWindow: string } }) {
  const [url, setUrl] = useState(path);
  const [copied, setCopied] = useState(false);
  const [canNative, setCanNative] = useState(false);
  useEffect(() => {
    setUrl(new URL(path, window.location.origin).toString());
    setCanNative(typeof navigator.share === 'function');
  }, [path]);

  const enc = encodeURIComponent;
  const targets: { name: IconName; label: string; href: string }[] = [
    { name: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { name: 'x', label: 'X', href: `https://x.com/intent/post?url=${enc(url)}&text=${enc(title)}` },
    { name: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${enc(`${title} ${url}`)}` },
    { name: 'linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
  ];
  const btn = 'grid size-11 place-items-center border border-line text-navy-950 transition-all duration-300 hover:-translate-y-0.5 hover:border-navy-950 hover:bg-navy-950 hover:text-ivory';

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <span className="ui me-2 text-[0.75rem] font-bold uppercase tracking-[0.16em] text-gold-700 rtl:tracking-normal">{labels.share}</span>
      {canNative && (
        <button type="button" className={btn} aria-label={labels.share} onClick={() => navigator.share({ title, url }).catch(() => {})}>
          <Icon name="share" className="size-[1.1rem]" />
        </button>
      )}
      {targets.map((tg) => (
        <a key={tg.name} href={tg.href} target="_blank" rel="noopener noreferrer" className={btn} aria-label={`${tg.label} ${labels.newWindow}`}>
          <Icon name={tg.name} className="size-[1.1rem]" />
        </a>
      ))}
      <a href={`mailto:?subject=${enc(title)}&body=${enc(url)}`} className={btn} aria-label={labels.email}><Icon name="mail" className="size-[1.1rem]" /></a>
      <button
        type="button"
        className={btn}
        aria-label={labels.copyLink}
        onClick={async () => {
          try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* presse-papiers indisponible */ }
        }}
      >
        <Icon name="link" className="size-[1.1rem]" />
      </button>
      <button type="button" className={btn} aria-label={labels.print} onClick={() => window.print()}><Icon name="print" className="size-[1.1rem]" /></button>
      <span role="status" aria-live="polite" className={`ui ms-2 text-[0.8rem] font-semibold text-td-green transition-opacity ${copied ? 'opacity-100' : 'opacity-0'}`}>
        {copied ? labels.linkCopied : ''}
      </span>
    </div>
  );
}
