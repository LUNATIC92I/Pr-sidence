import { notFound } from 'next/navigation';

/** Toute URL inconnue sous une langue affiche la page 404 personnalisée, dans le gabarit du portail. */
export default function CatchAll() {
  notFound();
}
