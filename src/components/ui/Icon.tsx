/** Pictogrammes au trait fin, dessinés pour le portail (aucune bibliothèque générique). */
type Name =
  | 'search' | 'arrow' | 'arrow-up' | 'menu' | 'close' | 'chevron' | 'download' | 'share' | 'link' | 'print'
  | 'mail' | 'pin' | 'phone' | 'document' | 'expand' | 'prev' | 'next'
  | 'facebook' | 'x' | 'youtube' | 'instagram' | 'linkedin' | 'tiktok' | 'whatsapp';

const paths: Record<Name, React.ReactNode> = {
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
  arrow: <path d="M4 12h15m-5-5 5 5-5 5" />,
  'arrow-up': <path d="M12 20V5m-5 5 5-5 5 5" />,
  menu: <path d="M3 7h18M3 12h18M9 17h12" />,
  close: <path d="m5 5 14 14M19 5 5 19" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  download: <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" />,
  share: <><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.2 10.8 7.6-3.6m-7.6 6 7.6 3.6" /></>,
  link: <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />,
  print: <path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" />,
  mail: <><rect x="3" y="5" width="18" height="14" /><path d="m3 6 9 7 9-7" /></>,
  pin: <><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></>,
  phone: <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2" />,
  document: <><path d="M6 2h8l5 5v15H6z" /><path d="M14 2v5h5M9 13h7M9 17h7" /></>,
  expand: <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />,
  prev: <path d="m15 5-7 7 7 7" />,
  next: <path d="m9 5 7 7-7 7" />,
  facebook: <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V8z" />,
  x: <path d="m4 4 16 16M20 4 4 20" />,
  youtube: <><rect x="2.5" y="5.5" width="19" height="13" rx="3" /><path d="m10 9 5 3-5 3z" /></>,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" /></>,
  linkedin: <><path d="M4 9h3v11H4zM5.5 4.5v.01M10 20V9h3v2a3.5 3.5 0 0 1 7 1v8h-3v-7a1.5 1.5 0 0 0-3 0v7z" /></>,
  tiktok: <path d="M14 3v11a4 4 0 1 1-4-4m4-7c.5 2.5 2.5 4.5 5 5" />,
  whatsapp: <><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z" /></>,
};

export function Icon({ name, className = 'size-5', strokeWidth = 1.5 }: { name: Name; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  );
}
export type IconName = Name;
