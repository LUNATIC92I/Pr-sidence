import Image from 'next/image';
import type { ContentImage } from '@/lib/content/schema';
import type { Locale } from '@/lib/i18n/config';

/**
 * Cadre photographique. Sans photographie officielle, affiche un emplacement typographique
 * clairement identifié — jamais une image de substitution.
 */
export function MediaFrame({
  image, locale, ratio = 'aspect-[3/2]', sizes, priority = false, fallbackLabel, className = '', tone = 'light',
}: {
  image?: ContentImage | null; locale: Locale; ratio?: string; sizes: string; priority?: boolean; fallbackLabel: string; className?: string; tone?: 'light' | 'dark';
}) {
  if (image) {
    return (
      <div className={`zoom-media relative ${ratio} bg-navy-100 ${className}`}>
        <Image
          src={image.src}
          alt={(locale === 'ar' && image.alt_ar) || image.alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }
  return (
    <div className={`${tone === 'dark' ? 'slot' : 'slot-light'} relative grid ${ratio} place-items-center overflow-hidden ${className}`}>
      <span className="ui px-6 text-center text-[0.7rem] font-bold uppercase tracking-[0.22em] opacity-70 rtl:tracking-normal">{fallbackLabel}</span>
    </div>
  );
}
