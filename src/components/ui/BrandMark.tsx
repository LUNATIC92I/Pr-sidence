import Image from 'next/image';

/**
 * Bloc-marque de la Présidence.
 * Si le logo officiel est fourni (content/site.json → logo), il est affiché ;
 * sinon, une composition typographique sobre aux couleurs nationales est utilisée,
 * sans imiter d'armoiries.
 */
export function BrandMark({
  logo,
  republic,
  presidency,
  tone = 'light',
  compact = false,
}: {
  logo: { src: string; alt: string; width: number; height: number } | null;
  republic: string;
  presidency: string;
  tone?: 'light' | 'dark';
  compact?: boolean;
}) {
  const fg = tone === 'light' ? 'text-ivory' : 'text-navy-950';
  return (
    <span className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
      {logo ? (
        <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} className={compact ? 'h-10 w-auto' : 'h-12 w-auto'} priority />
      ) : (
        <span aria-hidden className={`flex ${compact ? 'h-10' : 'h-12'} w-[9px] flex-col`}>
          <span className="flex-1 bg-[#1d4b78]" />
          <span className="flex-1 bg-td-yellow" />
          <span className="flex-1 bg-td-red" />
        </span>
      )}
      <span className={`flex flex-col leading-none ${fg}`}>
        <span className="ui text-[0.58rem] font-bold uppercase tracking-[0.2em] sm:text-[0.625rem] sm:tracking-[0.24em] opacity-80 rtl:tracking-normal rtl:text-xs">{republic}</span>
        <span className={`font-display ${compact ? 'text-[1.1rem] sm:text-[1.3rem]' : 'text-[1.15rem] sm:text-[1.45rem]'} font-semibold leading-[1.05] mt-1`}>{presidency}</span>
      </span>
    </span>
  );
}
