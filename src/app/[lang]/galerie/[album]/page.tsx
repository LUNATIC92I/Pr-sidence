import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { resolveLocale, home } from '@/lib/page';
import { buildMetadata, siteUrl } from '@/lib/seo';
import { getAlbum, t } from '@/lib/content';
import { formatDate } from '@/lib/format';
import { dirOf } from '@/lib/i18n/config';
import { PageHero } from '@/components/ui/PageHero';
import { PhotoMosaic } from '@/components/gallery/Lightbox';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata({ params }: PageProps<'/[lang]/galerie/[album]'>): Promise<Metadata> {
  const { lang } = await resolveLocale(params);
  const { album } = await params;
  const a = getAlbum(album);
  if (!a) return {};
  const c = a.photos[0];
  return buildMetadata(lang, { title: t(a, 'title', lang), description: t(a, 'description', lang) || undefined, path: `/galerie/${a.slug}`, image: { src: c.src, alt: c.alt, width: c.width, height: c.height } });
}

export default async function AlbumPage({ params }: PageProps<'/[lang]/galerie/[album]'>) {
  const { lang, d } = await resolveLocale(params);
  const { album } = await params;
  const a = getAlbum(album);
  if (!a) notFound();
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const title = t(a, 'title', lang);
  const base = siteUrl();
  return (
    <>
      <PageHero
        kicker={`${d.categories[a.category]} · ${formatDate(a.date, lang)}`}
        title={title}
        lead={t(a, 'description', lang) || undefined}
        crumbs={[home(lang, d), { label: d.nav.gallery, href: `/${lang}/galerie` }, { label: title, href: `/${lang}/galerie/${a.slug}` }]}
        crumbLabel={d.a11y.breadcrumb}
      />
      <div className="shell py-16 md:py-24">
        <p className="meta mb-10">{a.photos.length} {d.content.photos}</p>
        <PhotoMosaic
          dir={dirOf(lang)}
          photos={a.photos.map((p) => ({ src: p.src, width: p.width, height: p.height, alt: (lang === 'ar' && p.alt_ar) || p.alt, caption: (lang === 'ar' && p.caption_ar) || p.caption, credit: p.credit }))}
          labels={{ close: d.a11y.close, previous: d.a11y.previous, next: d.a11y.next, of: d.a11y.of, photo: d.a11y.photo, expand: d.a11y.expandPhoto }}
        />
      </div>
      <JsonLd
        nonce={nonce}
        data={{
          '@context': 'https://schema.org',
          '@type': 'ImageGallery',
          name: title,
          datePublished: a.date,
          publisher: { '@id': `${base}/#organisation` },
          image: a.photos.map((p) => ({ '@type': 'ImageObject', contentUrl: `${base}${p.src}`, caption: p.caption ?? p.alt, ...(p.credit ? { creditText: p.credit } : {}) })),
        }}
      />
    </>
  );
}
