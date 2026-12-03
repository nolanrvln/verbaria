# Prompts Claude Code — suite des jalons

Un prompt par étape, à coller dans Claude Code, dans le dossier `verbaria-final` (dépôt `nolanrvln/verbaria`). Ce dossier est la copie versionnée des prompts du projet claude.ai « Verbaria » (`prompts/`). Avant chaque étape, recopie la version à jour de `pilotage/cadrage.md` dans `docs/cadrage.md`.

**Fusion** : pas de pull request. Une fois `npm run verify` vert sur la branche, on fusionne `main` en avance rapide puis on pousse ; la CI et Pages partent de `main`.

| Étape | Contenu                                                                                                    | Prompt                        | État              |
| ----- | ---------------------------------------------------------------------------------------------------------- | ----------------------------- | ----------------- |
| J0    | Socle : dépôt, CI, Pages, base versionnée, sauvegarde, PWA hors ligne                                      | `J0-socle.md`                 | Livré             |
| J1    | Première séance : FSRS, Reconnaître, Écrire, introduction des mots, voix                                   | `J1-premiere-seance.md`       | Livré             |
| J2a   | Phrase à trous, Dictée, Répétition, Conjugaison, test de niveau, comètes, écran de démonstration           | `J2a-exercices-et-test.md`    | Livré (`7bfd89a`) |
| J2b   | Navigation (4 onglets, en-tête, retour Android), Nuit, Registre, Réglages, homographes, voix dans l'export | `J2b-navigation-et-ecrans.md` | Prêt              |
| J2c   | Familier provisoire (lumière, évolution, sommeil), derrière une interface stable                           | —                             | À écrire          |
| J2d   | Carte du ciel en Canvas (version allégée)                                                                  | —                             | À écrire          |

La fin de J2 marque la fin de la V1 et le début des 30 jours d'usage réel.

**À reprendre dans J2c** : le sommeil du familier repose sur `observedNights`, et l'évolution compte les mots présumés connus (D11).
