---
name: ajouter-page-publique
description: Ajouter une page publique, exposer une URL ou rendre un écran navigable avec Express, Svelte et Vite.
---

# Ajouter une page publique

Si la demande part d’une maquette, utiliser aussi le skill integrer-maquette-figma.

1. Identifier le domaine et vérifier les routes et redirections existantes dans Express.
2. Placer le composant Svelte et sa déclaration `*.page.ts` ensemble dans `front/src`. Suivre `catalogue/catalogue.page.ts` pour une page avec données ou la déclaration de la page entreprises pour une page simple.
3. Définir le `slug` avec un slash initial et sans slash final, sauf pour l’accueil (`/`), le titre et la description. Déclarer l’import dynamique `composant`. Renseigner `modifiéLe` uniquement pour une page du sitemap. Omettre `layout` pour la présentation par défaut ou choisir `'sans-menu'` ou `'sans-navigation'`. Préciser `id` uniquement si un sélecteur cible le conteneur de la page. Conserver les noms de fichiers en français sans accents et les composants en PascalCase.
4. Déclarer `route` sur chaque page. Choisir `'publique'` ou `'connectée'` pour une route automatique, ou `{ type: 'personnalisée' }` si Express gère le rendu séparément. Les pages publiques figurent automatiquement dans le sitemap. Pour y inclure une route personnalisée, utiliser `route: { type: 'personnalisée', inclureDansSitemap: true }`. Les pages avec `noindex: true` restent exclues.
5. Pour les données publiques, déclarer les chargeurs et les intégrer à l’adaptateur de rendu. Transmettre les paramètres validés depuis Express. Toutes les pages sont rendues côté serveur. Réutiliser les données initiales à l’hydratation. Réserver les accès aux API du navigateur à `onMount` ou aux gestionnaires d’évènements.
6. Vite découvre les déclarations automatiquement. Utiliser le layout partagé et les composants de `front/src/ui`.
7. Lancer `pnpm --filter @anssi-portail/svelte test` et `pnpm --filter @anssi-portail/svelte build`. Vérifier les routes Express concernées, le HTML sans JavaScript, les métadonnées, les interactions, le rendu mobile et l’absence d’erreur d’hydratation.
