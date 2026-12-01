# Verbaria

PWA pour apprendre le vocabulaire de l'espagnol d'Espagne et de l'italien, du A1 au C1, depuis le français. Hors ligne, sans compte ni serveur : les données restent sur l'appareil (export et import JSON).

## Commandes

| Commande                | Rôle                                                    |
| ----------------------- | ------------------------------------------------------- |
| `npm run dev`           | serveur de développement (`/verbaria/`)                 |
| `npm run verify`        | lint, types, tests unitaires, contenu, build            |
| `npm run test:e2e`      | tests Playwright (build + preview, Chromium mobile)     |
| `npm run check:content` | vérification des fichiers de mots ES et IT              |
| `npm run icons`         | régénère les icônes PNG depuis `public/favicon.svg`     |

Règles de travail : voir [`CLAUDE.md`](CLAUDE.md). Tests sur téléphone : [`docs/test-telephone.md`](docs/test-telephone.md).
