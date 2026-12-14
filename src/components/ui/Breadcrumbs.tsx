import Link from 'next/link';
import { headers } from 'next/headers';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo';

export interface Crumb { label: string; href: string }

export async function Breadcrumbs({ items, label, tone = 'light' }: { items: Crumb[]; label: string; tone?: 'light' | 'dark' }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const base = tone === 'light' ? 'text-ivory/65' : 'text-muted';
  return (
    <>
      <nav aria-label={label} className={`ui text-[0.8125rem] font-semibold ${base}`}>
        <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {items.map((it, i) => {
            const last = i === items.length - 1;
            return (
              <li key={it.href} className="flex items-center gap-2.5">
                {i > 0 && <span aria-hidden className="h-px w-3 bg-gold-500" />}
                {last ? (
                  <span aria-current="page" className={`line-clamp-1 max-w-[40ch] ${tone === 'light' ? 'text-ivory' : 'text-navy-950'}`}>{it.label}</span>
                ) : (
                  <Link href={it.href} className="link-reveal hover:text-gold-500">{it.label}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbLd(items)} nonce={nonce} />
    </>
  );
}
