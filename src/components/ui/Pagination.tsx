import Link from 'next/link';
import { Icon } from './Icon';

function pagesToShow(current: number, total: number): (number | '…')[] {
  const set = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - (sorted[i - 1] as number) > 1) out.push('…');
    out.push(p);
  });
  return out;
}

export function Pagination({ current, total, hrefFor, labels }: { current: number; total: number; hrefFor: (page: number) => string; labels: { pagination: string; previous: string; next: string; page: string } }) {
  if (total <= 1) return null;
  const cls = 'ui grid size-12 place-items-center border text-[0.9rem] font-bold transition-colors';
  return (
    <nav aria-label={labels.pagination} className="mt-16 flex justify-center">
      <ul className="flex items-center gap-2">
        <li>
          {current > 1 ? (
            <Link href={hrefFor(current - 1)} rel="prev" aria-label={labels.previous} className={`${cls} border-line hover:border-navy-950`}><Icon name="prev" className="size-4 rtl:-scale-x-100" /></Link>
          ) : <span aria-hidden className={`${cls} border-line opacity-40`}><Icon name="prev" className="size-4 rtl:-scale-x-100" /></span>}
        </li>
        {pagesToShow(current, total).map((p, i) => (
          <li key={i}>
            {p === '…' ? <span className="px-1 text-muted">…</span> : (
              <Link
                href={hrefFor(p)}
                aria-label={`${labels.page} ${p}`}
                aria-current={p === current ? 'page' : undefined}
                className={`${cls} ${p === current ? 'border-navy-950 bg-navy-950 text-ivory' : 'border-line hover:border-navy-950'}`}
              >
                {p}
              </Link>
            )}
          </li>
        ))}
        <li>
          {current < total ? (
            <Link href={hrefFor(current + 1)} rel="next" aria-label={labels.next} className={`${cls} border-line hover:border-navy-950`}><Icon name="next" className="size-4 rtl:-scale-x-100" /></Link>
          ) : <span aria-hidden className={`${cls} border-line opacity-40`}><Icon name="next" className="size-4 rtl:-scale-x-100" /></span>}
        </li>
      </ul>
    </nav>
  );
}
