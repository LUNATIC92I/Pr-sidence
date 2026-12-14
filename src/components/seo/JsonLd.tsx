/** Données structurées Schema.org. Le contenu est sérialisé et échappé (pas d'injection de balise). */
export function JsonLd({ data, nonce }: { data: object | object[]; nonce?: string }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: json }} />;
}
