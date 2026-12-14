import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata } from '@/lib/seo';
import { getAlbums, t } from '@/lib/content';
import { GALLERY_CATEGORIES } from '@/lib/content/schema';
import { formatDate } from '@/lib/format';
import { PageHero } from '@/components/ui/PageHero';
import { EmptyState } from '@/components/ui/EmptyState';
import { CategoryFilter } from '@/components/content/CategoryFilter';
import { Reveal } from '@/components/motion/Reveal';

export async function generateMetadata({ params }: PageProps<'/[lang]/galerie'>): Promise<Metadata> {
  const { lang, d } = await resolveLocale(params);
  return buildMetadata(lang, { title: d.nav.gallery, description: d.pages.galleryLead, path: '/galerie' });
}

export default async function GalleryPage({ params, searchParams }: PageProps<'/[lang]/galerie'>) {
  const { lang, d } = await resolveLocale(params);
  const sp = await searchParams;
  const raw = Array.isArray(sp.categorie) ? sp.categorie[0] : sp.categorie;
  const current = raw && (GALLERY_CATEGORIES as readonly string[]).includes(raw) ? raw : null;
  const all = getAlbums();
  const albums = current ? all.filter((a) => a.category === current) : all;
  const base = `/${lang}/galerie`;
  return (
    <>
      <PageHero variant="centered" kicker={d.home.galleryKicker} title={d.nav.gallery} lead={d.pages.galleryLead} crumbs={[home(lang, d), { label: d.nav.gallery, href: base }]} crumbLabel={d.a11y.breadcrumb} />
      <div className="shell py-16 md:py-24">
        <div className="mb-14">
          <CategoryFilter
            label={d.content.category}
            current={current ?? 'all'}
            items={[
              { key: 'all', label: d.pages.allAlbums, href: base, count: all.length },
              ...GALLERY_CATEGORIES.map((c) => ({ key: c, label: d.categories[c], href: `${base}?categorie=${c}`, count: all.filter((a) => a.category === c).length })),
            ]}
          />
        </div>
        {albums.length === 0 ? (
          <EmptyState title={d.empty.title} text={d.empty.gallery} />
        ) : (
          <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((a, i) => {
              const cover = a.photos[0];
              return (
                <Reveal as="li" key={a.slug} delay={(i % 3) * 0.07} className={`group relative ${i % 5 === 0 ? 'lg:col-span-2' : ''}`}>
                  <div className={`zoom-media relative ${i % 5 === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]'} bg-navy-100`}>
                    <Image src={cover.src} alt={(lang === 'ar' && cover.alt_ar) || cover.alt} fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
                    <span className="ui absolute end-0 top-0 bg-navy-950 px-3 py-2 text-[0.72rem] font-bold text-ivory">{a.photos.length} {d.content.photos}</span>
                  </div>
                  <p className="ui mt-5 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-gold-700 rtl:tracking-normal">
                    {d.categories[a.category]} · <time dateTime={a.date}>{formatDate(a.date, lang)}</time>
                  </p>
                  <h2 className="mt-2 font-display text-[1.6rem] leading-snug text-navy-950">
                    <Link href={`${base}/${a.slug}`} className="link-reveal after:absolute after:inset-0">{t(a, 'title', lang)}</Link>
                  </h2>
                </Reveal>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
