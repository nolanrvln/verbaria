# Mode autonome — J2b2 puis J2c

Je ne suis pas là pour répondre. Enchaîne **J2b2** (`prompts/J2b2-identites-stables.md`) puis **J2c** (`prompts/J2c-familier.md`) jusqu'au bout, ou jusqu'à la fin de mon quota. Tout doit pouvoir être repris à n'importe quel moment par une nouvelle session.

## Règles du mode autonome

- **Pas d'attente d'accord.** Là où un prompt dit « propose un plan et attends mon accord », écris le plan dans `docs/journal-auto.md`, puis exécute-le.
- **Pas de question.** Face à une ambiguïté, prends la lecture la plus raisonnable du prompt et du cadrage, applique-la et note-la dans le journal (« Décision : … — pourquoi »). Quand un prompt dit « je tranche » ou « sans mon accord » (seuils de la simulation, par exemple), ne change rien : note seulement ta recommandation.
- **Source de vérité** : `docs/cadrage.md` (D1 à D17). S'il contredit le `_contexte.md` chargé à l'ouverture, c'est le cadrage qui fait foi.
- **Interdits** : modifier le prototype `../verbaria`, écrire dans le vault Obsidian, réécrire l'historique (`push --force`, `rebase` de `main`), supprimer une branche, changer un seuil chiffré du cadrage.
- **Blocage** : si un test reste rouge après 3 tentatives de correction honnêtes, ou si une étape demande quelque chose que seul moi peux faire (authentification GitHub, par exemple), arrête ce jalon. Pousse la branche telle quelle, décris le blocage dans le journal et arrête-toi là, sans commencer le jalon suivant.

## Économie du quota

- **Lis le code par morceaux** (`grep`, plages de lignes), jamais des fichiers entiers sans besoin.
- **Pendant le travail**, lance seulement les tests unitaires et Playwright du sujet en cours. `verify` tourne déjà avant chaque commit. La suite Playwright complète ne se lance qu'une fois, en fin de jalon.
- **La simulation sur 365 jours de J2c** : une seule fois, à la fin.
- **Pas de sous-agents**, pas de recherche web.

## Points de reprise

- **Après chaque commit**, pousse la branche du jalon (`git push -u origin <branche>`), pour que rien ne se perde si le quota s'épuise.
- **Tiens `docs/journal-auto.md` à jour** à chaque commit, en moins de 60 lignes :
  - jalon en cours et branche ;
  - étapes faites (avec leur commit) et étape suivante ;
  - décisions prises en route ;
  - blocages et points à vérifier sur téléphone.

  Commite-le avec le reste.

- **Fin d'un jalon** : `npm run verify` et `npm run test:e2e` verts, fusion en avance rapide sur `main`, push. Note dans le journal ce que le prompt du jalon demande de rendre à la fin (taille du verrou, simulation, dessin simplifié, décisions).

## Déroulé

1. **Reprise** : lis `docs/journal-auto.md` s'il existe, et reprends à l'étape suivante qui y est notée. Sinon :
   - commite sur `main` et pousse les fichiers non commités de `docs/` et `prompts/` (« Cadrage D15 à D17, prompts J2b2, J2c et mode autonome ») ;
   - crée `docs/journal-auto.md`.
2. **J2b2** : applique `prompts/J2b2-identites-stables.md`, avec les règles ci-dessus.
3. **J2c** : applique `prompts/J2c-familier.md` de la même façon. Ne commence que si J2b2 est fusionné dans `main`.
4. **Fin** : quand les deux jalons sont fusionnés, ou à un blocage, termine le journal par une note de passation de 10 lignes (état, commits, décisions, suite). Donne-moi la même note dans ta réponse finale.

Ne commence pas J2d : son prompt n'existe pas encore.
