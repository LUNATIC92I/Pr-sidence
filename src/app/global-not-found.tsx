import type { Metadata } from 'next';
import '@/styles/globals.css';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { NotFoundView } from '@/components/ui/NotFoundView';

export const metadata: Metadata = { title: 'Page introuvable — Présidence de la République du Tchad', robots: { index: false } };

export default function GlobalNotFound() {
  const d = getDictionary('fr');
  return (
    <html lang="fr-TD" dir="ltr">
      <body>
        <main>
          <NotFoundView d={d} lang="fr" LinkComp="a" />
        </main>
      </body>
    </html>
  );
}
