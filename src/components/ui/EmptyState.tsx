/** Emplacement réservé à un contenu officiel non encore intégré (clairement identifié). */
export function EmptyState({ title, text, tone = 'light', compact = false }: { title: string; text: string; tone?: 'light' | 'dark'; compact?: boolean }) {
  return (
    <div
      role="note"
      className={`${tone === 'dark' ? 'slot border-white/15' : 'slot-light border-line'} relative border ${compact ? 'px-6 py-8' : 'px-8 py-14 md:px-14 md:py-20'}`}
    >
      <span aria-hidden className="absolute start-0 top-0 h-full w-[3px] bg-gold-500" />
      <p className={`kicker ${tone === 'dark' ? 'kicker-light' : ''}`}>{title}</p>
      <p className={`mt-4 max-w-2xl ${compact ? 'text-[0.95rem]' : 'text-[1.05rem]'} leading-relaxed ${tone === 'dark' ? 'text-ivory/80' : 'text-muted'}`}>{text}</p>
    </div>
  );
}
