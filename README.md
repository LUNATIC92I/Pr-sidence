# Portail de la Présidence de la République du Tchad

Refonte complète du portail officiel (référence : <https://presidence.td/>) : nouvelle identité
graphique, nouvelle architecture, plateforme fonctionnelle bilingue français / arabe.

> **Principe éditorial absolu** — aucun contenu officiel n'est inventé. Les discours, communiqués,
> actualités, biographies, photographies et statistiques proviennent exclusivement des sources de la
> Présidence. Tant qu'un contenu n'est pas intégré, un **emplacement clairement identifié** est affiché
> (« Contenu en cours d'intégration », « Emplacement réservé »). Voir [docs/AUDIT.md](docs/AUDIT.md).

## Démarrage

```bash
npm install
npm run build && npm start          # http://localhost:3000 (redirige vers /fr ou /ar)
npm run dev                         # développement
```

Prévisualiser les gabarits remplis avec un **jeu de test** (jamais publié, textes marqués `[TEST]`) :

```bash
npm run fixtures && npm run build && npm run start:fixtures   # http://localhost:3001
```

Node ≥ 20. Variables d'environnement : voir [`.env.example`](.env.example).

## Pile technique

| Domaine | Choix |
| --- | --- |
| Framework | Next.js 16 (App Router, Proxy), React 19, TypeScript strict |
| Styles | Tailwind CSS 4 + couche de composants (`src/styles/globals.css`) |
| Animations | Framer Motion (respect de `prefers-reduced-motion`) + View Transitions CSS |
| Contenu | Markdown + JSON versionnés dans `content/`, validés par Zod au rendu |
| Polices | Auto-hébergées (@fontsource) : Cormorant Garamond, Inter, Manrope, Amiri, IBM Plex Sans Arabic |
| Sécurité | CSP à nonce par requête, en-têtes durcis, formulaire protégé |

## Arborescence

```
content/                 Contenus éditoriaux (seule source de vérité)
  site.json              Logo, visuel d'accueil, coordonnées, réseaux, institutions, statistiques vérifiées
  president.json         Nom, portraits, biographie, repères, attributions
  presidence.json        Présentation, missions, organisation
  actualites/*.md        Actualités   (front-matter + Markdown ; traduction optionnelle <slug>.ar.md)
  discours/*.md          Discours et interventions
  communiques/*.md       Communiqués officiels
  galerie/<slug>.json    Albums photographiques
  documents.json         Publications et documents officiels (PDF)
public/media/            Photographies officielles
public/documents/        PDF officiels
scripts/                 Import WordPress, vérification du contenu, jeu de test
src/app/[lang]/          Pages (fr, ar)
src/components/          Composants (layout, home, content, gallery, forms, motion, ui, seo)
src/lib/                 i18n, chargement du contenu, recherche, SEO, routes, sécurité
src/proxy.ts             Langue, CSP à nonce, vrais 404 et redirections
```

## Pages

Accueil · Le Président · La Présidence (présentation, organisation) · Actualités (+ catégories) ·
Activités présidentielles · Déplacements officiels · Coopération internationale · Conseil des ministres ·
Discours (+ détail) · Communiqués (+ détail, filtre par année) · Galerie (+ albums, Lightbox) ·
Publications et documents · Archives (année / mois) · Recherche · Contact · Mentions légales ·
Confidentialité · Accessibilité · Plan du site · 404 personnalisée. Chaque page existe en `/fr/…` et `/ar/…`.

## Intégrer les contenus authentiques

Voir le guide détaillé : [docs/INTEGRATION-CONTENUS.md](docs/INTEGRATION-CONTENUS.md).

```bash
# Import depuis l'API WordPress du site actuel (à lancer depuis un poste autorisé)
node scripts/import-wordpress.mjs --collection actualites --dry-run
node scripts/import-wordpress.mjs --collection actualites --category audiences --wp-category <id>
npm run content:check   # vérifie images, PDF, slugs, champs obligatoires
npm run build           # échoue si un contenu ne respecte pas les schémas
```

## Fonctionnalités

- Recherche interne (insensible aux accents et aux diacritiques arabes), filtrable par type
- Catégories, rubriques thématiques, archives par année et mois, pagination serveur (`?page=N`)
- Pages détaillées avec date, lieu, référence, PDF consultable / téléchargeable, partage
  (Web Share, Facebook, X, WhatsApp, LinkedIn, courriel, copie du lien, impression)
- Galerie en mosaïque + Lightbox (clavier, balayage tactile, focus piégé)
- Bilingue FR / AR (RTL complet), anglais préparé (`src/lib/i18n/config.ts`)
- SEO : métadonnées, Open Graph, `hreflang`, `sitemap.xml`, `robots.txt`, fil d'Ariane,
  Schema.org (`GovernmentOrganization`, `WebSite` + `SearchAction`, `BreadcrumbList`,
  `NewsArticle`, `Person`, `ImageGallery`)
- Vrais statuts HTTP 404 et redirections 308 calculés dans le Proxy
- Compteurs animés **uniquement** pour les statistiques vérifiées et sourcées (`site.json → officialFigures`)

## Sécurité

- CSP stricte : `script-src 'self' 'nonce-…' 'strict-dynamic'`, `object-src 'none'`, `frame-ancestors 'none'`
- HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP
- Markdown rendu sans HTML brut (aucune injection possible), liens externes `noopener`
- Formulaire de contact : contrôle d'origine (CSRF), type et taille du corps, limitation de débit
  par IP hachée, champ piège, délai minimal, validation et nettoyage Zod, acheminement par webhook
  signé HMAC ou stockage local hors `public/`
- Ressources de contenu limitées à des chemins locaux (`/media`, `/documents`)
- Architecture prête pour un espace d'administration : le contenu est découplé (fichiers validés),
  remplaçable par un CMS headless ou une API protégée sans toucher aux composants.

## Accessibilité (WCAG 2.2 AA)

Lien d'évitement, navigation complète au clavier (menus, dialogues, Lightbox), focus visible,
`aria-current`, `aria-expanded`, régions `aria-live`, contrastes vérifiés (or lisible `#86682B` sur
fond clair), textes alternatifs obligatoires dans les schémas, `lang`/`dir` par champ pour les textes
non traduits, `prefers-reduced-motion` respecté.

## Déploiement

`next build` produit une sortie `standalone` (`.next/standalone`) incluant le dossier `content/`.
Copier également `public/` et `.next/static/`. Placer le service derrière un proxy HTTPS qui transmet
`X-Forwarded-Proto` et `X-Forwarded-For`.
