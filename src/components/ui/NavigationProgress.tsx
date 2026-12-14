'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

/**
 * Animation de chargement des navigations : un filet d'or progresse en haut de l'écran
 * dès qu'un lien interne est activé, puis se complète à l'affichage de la nouvelle page.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      setState('loading');
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  useEffect(() => {
    setState((s) => (s === 'loading' ? 'done' : s));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 500);
  }, [pathname, search]);

  if (state === 'idle') return null;
  return (
    <div
      aria-hidden
      className="route-progress transition-[transform,opacity] duration-500"
      style={{ transform: `scaleX(${state === 'loading' ? 0.7 : 1})`, opacity: state === 'done' ? 0 : 1, transitionDuration: state === 'loading' ? '8s' : '400ms' }}
    />
  );
}
