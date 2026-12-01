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

L'identifiant d'un mot est `es:<mot>` : il reste stable si on réordonne ou ajoute des lignes.
