# Charte graphique — Présidence de la République du Tchad

## Intention
Souveraineté, autorité, stabilité, prestige, modernité, transparence. Une esthétique éditoriale :
grandes compositions asymétriques, filets fins, contrastes maîtrisés, espaces blancs généreux,
photographie officielle mise en valeur. Ni dégradés décoratifs, ni cartes arrondies, ni pictogrammes
fantaisistes : angles droits, traits de 1,5 px, pictogrammes dessinés pour le portail.

## Couleurs (`src/styles/globals.css → @theme`)

| Rôle | Jeton | Valeur | Usage |
| --- | --- | --- | --- |
| Bleu présidentiel profond | `navy-950` | `#071D36` | Couleur dominante : en-tête, héros, pied de page |
| Bleu institutionnel | `navy-800` | `#123A60` | Survols, liens, bande nationale |
| Or élégant | `gold-500` | `#C5A45D` | Filets, séparateurs, accents **sur fond bleu** |
| Or lisible | `gold-700` | `#86682B` | Surtitres et textes dorés **sur fond clair** (contraste AA) |
| Blanc ivoire | `ivory` | `#F8F7F3` | Fond principal |
| Bleu clair | `navy-100` | `#DCE8F2` | Fonds d'images en chargement |
| Rouge national | `td-red` | `#C8102E` | Signature tricolore, erreurs de formulaire |
| Jaune national | `td-yellow` | `#FECB00` | Signature tricolore |
| Vert | `td-green` | `#00843D` | États de réussite (formulaire, copie du lien) |

**Signature nationale** : la bande tricolore *bleu · jaune · rouge* (ordre du drapeau) de 3–4 px
clôt chaque héros et ouvre le pied de page. Le vert ne figurant pas sur le drapeau tchadien, il n'est
pas utilisé dans cette signature mais réservé aux états de réussite.

## Typographie

| Usage | Latin | Arabe |
| --- | --- | --- |
| Titres | Cormorant Garamond 500–700 | Amiri 400/700 |
| Texte | Inter (variable) | IBM Plex Sans Arabic |
| Navigation, libellés | Manrope SemiBold/Bold | IBM Plex Sans Arabic |

Échelle : `display-xl` (≤ 100 px), `display-lg` (≤ 64 px), `display-md` (≤ 42 px), `lead` (17–20 px),
texte courant 16–18 px, interligne 1,65–1,8. Surtitres (`.kicker`) en petites capitales espacées
précédées d'un filet d'or. Numérotation des sections en italique doré (`01`, `02`…).

## Composants
Bloc-marque · barre institutionnelle · méga-menus · menu latéral mobile · dialogue de recherche ·
héros de page (4 variantes : standard, scindé, centré, monumental) · article principal · carte ·
ligne datée · emplacement réservé · pagination · filtres · barre de partage · mosaïque + Lightbox ·
compteur certifié · formulaire à libellés fixes · pied de page institutionnel.

## Mouvement
Courbe `cubic-bezier(0.22, 1, 0.36, 1)`. Révélation des titres ligne par ligne, voile bleu se retirant
des photographies, filets d'or qui se tracent, parallaxe ≤ 14 %, zoom d'image lent (1,2 s) au survol,
filet de progression lors des navigations, transitions de page douces. Tout est désactivé avec
`prefers-reduced-motion: reduce`.

## Photographie
Uniquement des photographies officielles de la Présidence, avec texte alternatif, légende et crédit.
Jamais d'image de banque ni d'illustration générée ; à défaut, un emplacement identifié.
