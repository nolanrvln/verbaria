# Verbaria — règles pour chaque session

- Lire `docs/cadrage.md` avant de travailler, et ne traiter que le jalon ou le chantier demandé.
- TypeScript strict, sans `any`. Un composant a une seule responsabilité ; signaler tout fichier qui dépasse 200 lignes.
- Tout texte d'interface passe par `src/texts/` (base `uranographia`, surcharges `toledo` et `sidereus`).
- Toute nouvelle table vient avec une migration (`src/db/migrations.ts`) et une fixture (`tests/fixtures/db-vN.json`), et entre automatiquement dans l'export (un test le garantit).
- Le contenu (`src/content/`) n'entre jamais dans IndexedDB : la base ne garde que l'état de l'élève, référencé par `langue:mot`.
- Ne jamais changer l'orthographe d'un mot sans `@forme-d'origine` ; ne jamais retirer d'identité du verrou. `check-content` bloque les deux.
- Modifier les fichiers par petites éditions, jamais en réécrivant un fichier entier par script. Fins de ligne LF.
- Chaque fonctionnalité arrive avec ses tests. `npm run verify` (lint, types, tests, contenu, build) doit passer avant chaque commit, et Claude le lance toujours avant d'annoncer qu'une tâche est finie.
- Le prototype `../verbaria` est en lecture seule.
- Pas de pull request : une fois `npm run verify` vert sur la branche, fusion de `main` en avance rapide, puis push ; la CI et Pages partent de `main`.

## Repères

- `src/app/` : coquille, démarrage (`boot.ts`), mises à jour, verrou « séance en cours », écrans.
- `src/db/` : schéma, migrations, types. `src/features/<fonctionnalité>/` : un dossier par fonctionnalité.
- Tests : `tests/unit` (Vitest + fake-indexeddb), `tests/e2e` (Playwright, Chromium en émulation mobile).
- Chemin de base `/verbaria/` (GitHub Pages).
