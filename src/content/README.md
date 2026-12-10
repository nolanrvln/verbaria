# Format du contenu

Un fichier par niveau CECRL et par langue, ex. `es/a1-base.js`.

Chaque fichier exporte une chaîne de texte, une ligne par mot :

```
es|fr|type|exemple_es|exemple_fr
```

- `# theme` : change le thème des lignes suivantes.
- `/` dans `es` ou `fr` sépare plusieurs réponses acceptées.
- Les noms portent leur article (`el perro`) pour apprendre le genre.
- `type` : n (nom), v (verbe), adj, adv, prep, pron, det, conj, num, expr.
- L'ordre des lignes = priorité d'apprentissage (fréquence).

## Identité d'un mot (D15)

L'identité d'un mot est `langue:mot` (`es:el perro`), calculée à la première publication. Elle ne
change plus jamais : la base de l'élève y rattache ses cartes et ses réponses.

- **Réordonner ou ajouter des lignes** ne touche à aucune identité.
- **Corriger une orthographe** : ajoute un dernier champ `@forme-d'origine`, qui garde l'identité.
  `el/la estudiante|l'étudiant(e)|n|…|…|@el estudiante` garde `es:el estudiante`. Sans exemple, les
  champs vides restent : `mot|traduction|type|||@forme-d'origine`. Après plusieurs corrections,
  c'est toujours la forme d'origine qui suit `@`.
- **Deux lignes d'une même langue ne peuvent pas avoir la même identité** (le chargement échoue).
- **Verrou** : `scripts/identifiants-verrou.json` liste toutes les identités publiées, par langue,
  et ne fait que grandir. Après un ajout de mots, lance `npm run ids:lock` (il ajoute les
  identités nouvelles, sans jamais en retirer).
- **Supprimer un mot exprès** : déclare son identité dans la section `retired` du verrou, avec une
  raison courte. Ses cartes et réponses restent dans la base et dans l'export, mais l'appli les
  ignore.
- `npm run check:content` échoue si une identité du verrou a disparu sans `@` ni `retired`, si une
  identité nouvelle n'est pas dans le verrou, ou si une identité a été retirée du verrou.
