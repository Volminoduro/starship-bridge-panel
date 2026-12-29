# Features et échanges

| Feature | Fichiers | Dépend de | Utilisée par |
|---|---|---|---|
| liaison-jeu | `src/` sauf `maj.js`, `public/vue.js`, `public/simulation.js`, `faux-jeu.js`, `vendor/` | pupitre, distribution | pupitre, distribution |
| pupitre | `public/` sauf `vue.js` et `simulation.js`, `test/` (partagé) | liaison-jeu, distribution | liaison-jeu, distribution |
| distribution | `src/maj.js`, `outils/`, `.github/`, `demarrer.bat`, `package.json`, `CHANGELOG.md` | liaison-jeu, pupitre | liaison-jeu, pupitre |

## Échanges entre threads
Si ta modification touche les fichiers ou le comportement d'une autre feature, ne la modifie pas : signale dans ton rapport au coordinateur la feature, le changement et ce qu'elle doit vérifier. Le coordinateur transmet au thread concerné.
