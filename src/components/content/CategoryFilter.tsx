import Link from 'next/link';

export function CategoryFilter({ items, current, label }: { items: { href: string; label: string; key: string; count?: number }[]; current: string; label: string }) {
  return (
    <nav aria-label={label} className="no-scrollbar -mx-5 overflow-x-auto px-5">
      <ul className="flex min-w-max gap-2 border-b border-line">
        {items.map((it) => {
          const active = it.key === current;
          return (
            <li key={it.key}>
              <Link
                href={it.href}
                aria-current={active ? 'page' : undefined}
                className={`ui relative flex items-center gap-2 px-4 py-4 text-[0.85rem] font-bold transition-colors ${active ? 'text-navy-950' : 'text-muted hover:text-navy-950'}`}
              >
                {it.label}
                {typeof it.count === 'number' && <span className="text-[0.72rem] font-semibold text-gold-700">{it.count}</span>}
                <span aria-hidden className={`absolute inset-x-3 -bottom-px h-[2px] bg-gold-500 transition-transform duration-500 ${active ? 'scale-x-100' : 'scale-x-0'}`} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
