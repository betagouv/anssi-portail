# Portail SvelteKit

Les pages et les routes API vivent dans `src/routes/`. Déclarer directement dans `+page.svelte` les écrans propres à une route. Ranger leurs sous-composants et modules privés à côté de la page, avec des sous-dossiers si nécessaire. Regrouper dans `src/lib/<fonctionnalité>/` les composants et modules utilisés par plusieurs routes, le serveur ou les Web Components externes. Les composants d’interface génériques partagés entre fonctionnalités vivent dans `src/lib/ui/`.
Charger les données nécessaires au premier affichage dans `+page.server.ts` via les services de `locals`. Les composants reçoivent les données de page. Garder les appels HTTP pour les interactions ultérieures et les clients externes.
Les six paquets de `webc-externes/` importent leurs composants depuis les exports de `@anssi-portail/msc` et construisent leurs propres bundles.

Les fichiers de `static/` sont servis à la racine du portail. Sass compile `src/styles/` dans `static/assets/styles/`.
Les tests suivent les chemins de leurs cibles dans `tests/lib/`, `tests/routes/`, `tests/server/`, `tests/commandes/` et `tests/static/`. Les tests HTTP des routes portent le suffixe `.http.spec.ts`. Les doubles et les données de test partagés vivent dans `tests/support/`.

Le [guide du serveur](src/server/AGENTS.md) décrit le serveur HTTP, les migrations et la console d’administration. Les règles du simulateur utilisées côté serveur et navigateur vivent dans `src/lib/nis2-simulateur/metier/`.

Pour les media queries, utiliser `détecteRendu()` et `détecteMédia()` de `src/lib/utils/rendu.svelte.ts`. La valeur serveur doit rester stable jusqu'au montage pour permettre l'hydratation.

Depuis la racine, lancer `pnpm dev` pour développer, `pnpm --filter @anssi-portail/msc test` pour le typage, le lint et les tests, et `pnpm build` pour construire le portail.

## Accès aux routes

Les pages de `(connecte)` exigent une session et redirigent vers `/connexion` avec leur destination. Prévoir un `+page.server.ts` pour que la navigation cliente sollicite le serveur. Les endpoints de `(authentifie)` renvoient `401` si la session manque. Pour une route mixte, appliquer la garde dans la méthode HTTP concernée. Les routes hors de ces groupes sont publiques par défaut.
