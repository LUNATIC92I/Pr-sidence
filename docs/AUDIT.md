# Étape 1 — Audit du site existant

## Contrainte d'accès rencontrée

Lors de la refonte (14 décembre 2026), le site <https://presidence.td/> n'a **pas pu être consulté**
depuis l'environnement de développement :

- toutes les requêtes (page d'accueil, `sitemap.xml`, `robots.txt`, `wp-sitemap.xml`) ont reçu une
  réponse **HTTP 403** de la protection Cloudflare du site ;
- l'accès par un navigateur automatisé contournant cette protection, puis la consultation des
  archives publiques (Wayback Machine), n'ont pas été autorisés dans cet environnement.

**Conséquence** : aucun texte, aucune photographie et aucun document n'a été repris du site actuel,
et **aucun n'a été inventé pour les remplacer**. La plateforme a été construite avec :

1. l'ensemble des rubriques demandées dans le cahier des charges (correspondant aux rubriques
   institutionnelles habituelles du site) ;
2. une architecture de contenu prête à recevoir les contenus authentiques ;
3. des **emplacements clairement identifiés** partout où un contenu officiel manque ;
4. un script d'import (`scripts/import-wordpress.mjs`) pour reprendre les publications du site actuel
   depuis un poste autorisé par la Présidence.

## Informations intégrées (faits publics, à valider)

| Donnée | Valeur | Statut |
| --- | --- | --- |
| Dénomination | République du Tchad — Présidence de la République | Factuel |
| Devise nationale | Unité – Travail – Progrès | Factuel (devise constitutionnelle) |
| Président de la République | Mahamat Idriss Déby Itno | Factuel |
| Repères biographiques | 20/04/2021, 06/05/2024, 23/05/2024 | Marqués « à valider » sur le site |
| Attributions constitutionnelles | 5 énoncés généraux | Marqués « à valider » sur le site |
| Institutions de la République | Primature, Assemblée nationale, Sénat, Conseil constitutionnel, Cour suprême | Sans lien tant que les URL officielles ne sont pas confirmées |

## Inventaire des emplacements à compléter

| Emplacement | Fichier | Affichage actuel |
| --- | --- | --- |
| Logo officiel de la Présidence | `content/site.json → logo` | Bloc-marque typographique aux couleurs nationales |
| Photographie officielle (accueil) | `content/site.json → hero` ou `president.json → portrait` | Emplacement « Portrait officiel… à intégrer » |
| Portrait du Président | `content/president.json → portrait` | Emplacement identifié |
| Biographie officielle (FR/AR) | `content/president.json → biography` | Emplacement identifié |
| Présentation de la Présidence | `content/presidence.json → presentation` | Emplacement identifié |
| Organigramme | `content/presidence.json → organisation` | Emplacement identifié |
| Coordonnées (téléphone, courriel, BP) | `content/site.json → contact` | « Coordonnée officielle à confirmer » |
| Réseaux sociaux officiels | `content/site.json → socials[].url` | Masqués tant que l'URL est vide |
| Liens des institutions | `content/site.json → institutions[].url` | Noms affichés sans lien |
| Actualités, discours, communiqués | `content/<collection>/*.md` | « Contenu en cours d'intégration » |
| Galerie | `content/galerie/*.json` + `public/media/` | « Contenu en cours d'intégration » |
| Documents PDF | `content/documents.json` + `public/documents/` | « Contenu en cours d'intégration » |
| Statistiques officielles | `content/site.json → officialFigures` | Section masquée (aucune donnée vérifiée) |
| Directeur de publication, hébergeur | Mentions légales | « Information à compléter par la Présidence » |

## Étape suivante recommandée

Depuis un poste autorisé : lancer `scripts/import-wordpress.mjs` (si le site actuel expose l'API
REST WordPress) ou fournir un export des contenus ; compléter les fichiers listés ci-dessus ;
exécuter `npm run content:check` puis `npm run build`.
