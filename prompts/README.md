# Prompts Claude Code — suite des jalons

Un prompt par étape, à coller dans Claude Code, dans le dossier `verbaria-final` (dépôt `nolanrvln/verbaria`). Ce dossier est la copie versionnée des prompts du projet claude.ai « Verbaria » (`prompts/`). Avant chaque étape, recopie la version à jour de `pilotage/cadrage.md` dans `docs/cadrage.md`.

**Fusion** : pas de pull request. Une fois `npm run verify` vert sur la branche, on fusionne `main` en avance rapide puis on pousse ; la CI et Pages partent de `main`.

| Étape | Contenu                                                                                                            | Prompt                        | État              |
| ----- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------- | ----------------- |
| J0    | Socle : dépôt, CI, Pages, base versionnée, sauvegarde, PWA hors ligne                                              | `J0-socle.md`                 | Livré             |
| J1    | Première séance : FSRS, Reconnaître, Écrire, introduction des mots, voix                                           | `J1-premiere-seance.md`       | Livré             |
| J2a   | Phrase à trous, Dictée, Répétition, Conjugaison, test de niveau, comètes, écran de démonstration                   | `J2a-exercices-et-test.md`    | Livré (`7bfd89a`) |
| J2b   | Navigation (4 onglets, en-tête, retour Android), Nuit, Registre, Réglages, homographes, voix dans l'export         | `J2b-navigation-et-ecrans.md` | Livré (`d674102`) |
| J2b2  | Identités stables : `@forme-d'origine`, verrou des identifiants, placement par liste de mots présumés connus (D15) | `J2b2-identites-stables.md`   | Prêt              |
| J2c   | Familier provisoire (lumière, évolution, sommeil, chroma), derrière une interface stable                           | `J2c-familier.md`             | Prêt, après J2b2  |
| J2d   | Carte du ciel en Canvas (version allégée)                                                                          | —                             | À écrire          |
| J2e   | Recette complète sur téléphone, puis corrections tirées du retour (D17)                                            | —                             | Après J2d         |

Les essais sur téléphone sont regroupés en une recette après J2d (D17) : chaque jalon ajoute ses points à `docs/test-telephone.md`. Viennent ensuite un jalon de corrections (J2e), puis les 30 jours d'usage réel.

**Pour lancer une étape** : demander à Claude Code d'exécuter le fichier, par exemple « Exécute `prompts/J2b2-identites-stables.md` ».
