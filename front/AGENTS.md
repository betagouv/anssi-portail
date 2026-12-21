# Portail Svelte

Le package @anssi-portail/svelte regroupe les pages, les composants partagés et les styles du portail.

- Déclarer chaque page dans son domaine avec un fichier *.page.ts conforme à src/page.ts. Vite découvre ces fichiers via src/pages.ts.
- src/serveur.ts rend le document et les métadonnées. src/client.ts hydrate src/Racine.svelte avec les mêmes données publiques.
- Conserver les contrôles d’accès et la résolution métier dans Express. Ne transmettre au navigateur que les champs publics.
- Les composants réservés au navigateur se chargent après montage. Préserver le HTML initial pour les autres pages.
- Les Web Components externes consomment les sources de ce package et vite.config.webc.ts.
- Vérifier les changements avec pnpm --filter @anssi-portail/svelte test et pnpm --filter @anssi-portail/svelte build.

## Media queries (SSR)

Ne pas appeler `new MediaQuery(...)` (`svelte/reactivity`) ni `window.matchMedia` dans un composant. Passer par `src/utils/rendu.svelte.ts` :

- `détecteRendu()` pour mobile / tablette / bureau ;
- `détecteMédia(requête, valeurServeur)` pour une autre requête (constantes `requêteMédia…` du même fichier).

Tant que le composant n'est pas monté (SSR et hydratation), la valeur est `valeurServeur`, pour que l'hydratation corresponde au HTML serveur. Si le même effet est faisable en CSS (`@media`), préférer le CSS.

## Code Style

- Svelte conventions (reactive statements, event handling, slot usage)
- TypeScript strict mode
- Prettier formatting (120-char lines, single quotes, trailing commas)
- Component names: PascalCase
- Reactive variables: camelCase
