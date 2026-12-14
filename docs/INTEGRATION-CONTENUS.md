# Guide d'intégration des contenus

Tous les contenus sont des fichiers versionnés dans `content/`. Après chaque ajout :
`npm run content:check` puis `npm run build` (le build échoue si un fichier est invalide).

## Actualité, discours, communiqué

`content/actualites/<slug>.md` (idem `discours/`, `communiques/`). Le nom du fichier est l'URL :
`/fr/actualites/<slug>`. Slug : minuscules, chiffres, tirets.

```markdown
---
title: "Titre exact de la publication officielle"
title_ar: "العنوان بالعربية"             # facultatif
date: "2026-11-28"
summary: "Chapeau officiel (2 à 3 phrases)."
summary_ar: "..."                        # facultatif
category: audiences                      # voir la liste ci-dessous (facultatif pour discours/communiqués)
featured: true                           # « À la une » sur l'accueil
place: "N'Djamena"                       # facultatif
reference: "N°…/PR/…"                    # facultatif (communiqués)
image: { src: "/media/actualites/photo.jpg", alt: "Description précise", width: 1600, height: 1067, caption: "Légende", credit: "Présidence de la République" }
pdf: "/documents/communique-xxx.pdf"     # facultatif
source: "https://presidence.td/…"        # URL d'origine (traçabilité)
---

Texte intégral en Markdown (le HTML brut est ignoré par sécurité).
```

Traduction arabe du corps : créer `<slug>.ar.md` (même front-matter facultatif, seul le corps est lu).
Sans traduction, la version arabe affiche le texte français, signalé « النص متوفر باللغة الفرنسية ».

Catégories : `audiences`, `deplacements-officiels`, `conseil-des-ministres`, `inaugurations`,
`ceremonies`, `cooperation-internationale`, `decisions`, `activites`, `evenements-nationaux`,
`rencontres-internationales`.

## Album photographique

`content/galerie/<slug>.json` — le nom du fichier doit être identique au `slug`.

```json
{
  "slug": "visite-officielle-exemple",
  "title": "Titre de l'album",
  "date": "2026-11-20",
  "category": "deplacements-officiels",
  "photos": [
    { "src": "/media/galerie/visite/01.jpg", "alt": "Description", "width": 2000, "height": 1333, "caption": "Légende", "credit": "Présidence" }
  ]
}
```
Catégories de galerie : `audiences`, `deplacements-officiels`, `ceremonies`,
`rencontres-internationales`, `evenements-nationaux`.

## Document officiel (PDF)

Déposer le fichier dans `public/documents/`, puis l'ajouter à `content/documents.json` :
```json
[{ "slug": "decret-exemple", "title": "…", "date": "2026-10-01", "kind": "decret", "file": "/documents/decret-exemple.pdf", "pages": 4, "sizeKb": 320 }]
```
`kind` : `decret`, `ordonnance`, `rapport`, `publication`, `discours`, `communique`, `autre`.

## Identité, Président, Présidence

- `content/site.json` : `logo`, `hero` (photographie d'accueil), `contact`, `socials[].url`,
  `institutions[].url`, `officialFigures` (statistiques **vérifiées** avec `source`).
- `content/president.json` : `portrait`, `secondaryPortrait`, `intro`, `biography` (Markdown FR/AR),
  `milestones[].verified`, `responsibilities.verified` (passer à `true` après validation : la mention
  « à valider » disparaît).
- `content/presidence.json` : `presentation`, `mission`, `organisation[]`.

## Images
Formats JPEG/PNG/WebP, 2000 px de large recommandés : le portail génère automatiquement les
versions AVIF/WebP adaptées à chaque écran (connexions limitées comprises).
