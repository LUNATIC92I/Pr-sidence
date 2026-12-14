import type { Crumb } from '@/components/ui/Breadcrumbs';
import { PageHero } from '@/components/ui/PageHero';
import { Reveal } from '@/components/motion/Reveal';

export function LegalPage({ kicker, title, crumbs, crumbLabel, sections }: { kicker: string; title: string; crumbs: Crumb[]; crumbLabel: string; sections: { title: string; body: React.ReactNode }[] }) {
  return (
    <>
      <PageHero kicker={kicker} title={title} crumbs={crumbs} crumbLabel={crumbLabel} />
      <div className="shell grid gap-12 py-20 md:py-28 lg:grid-cols-12">
        <nav aria-label={title} className="hidden lg:col-span-3 lg:block">
          <ol className="sticky top-28 space-y-3 border-s border-line ps-6">
            {sections.map((s, i) => (
              <li key={s.title}><a href={`#s${i + 1}`} className="ui text-[0.88rem] font-semibold text-muted hover:text-navy-950">{s.title}</a></li>
            ))}
          </ol>
        </nav>
        <div className="space-y-14 lg:col-span-8 lg:col-start-5">
          {sections.map((s, i) => (
            <Reveal as="section" key={s.title} aria-labelledby={`s${i + 1}`}>
              <p className="section-index text-lg">{String(i + 1).padStart(2, '0')}</p>
              <h2 id={`s${i + 1}`} className="display-md mt-2 text-navy-950">{s.title}</h2>
              <div className="mt-5 max-w-[68ch] text-[1.05rem] leading-relaxed text-muted">{s.body}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </>
  );
}
