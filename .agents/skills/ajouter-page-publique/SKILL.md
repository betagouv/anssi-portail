---
name: ajouter-page-publique
description: >-
  Ajoute une URL publique à MesServicesCyber ou transforme un écran existant
  en page navigable avec SvelteKit, avec ou sans maquette.
---

# Ajouter une page publique

Si la demande part d'une maquette Figma, utiliser aussi `integrer-maquette-figma`.

## Cadrer la page

Déterminer l'URL, le titre, le layout, les données requises et l'accès attendu. Vérifier si une ancienne URL nécessite une redirection. Repérer une page analogue sous `msc/src/routes`.

## Ajouter la route

- Créer le segment en kebab-case et son `+page.svelte`. Réutiliser le layout et les composants existants. Ranger les composants privés de la page dans le même répertoire.
- Pour une fiche de service ou ressource, compléter `msc/fiches.json`. Si la fiche a du contenu spécifique, utiliser les composants dans `msc/src/lib/fiches` comme référence.
- Définir les données de page dans `+page.server.ts` si le rendu dépend du serveur. Passer par `locals` pour accéder aux services injectés par `msc/src/server/api/msc/routes/svelteKit.ts`. Renvoyer des données sérialisables par SvelteKit. Définir le contrat dans `msc/contexte.d.ts` si nécessaire.
- Placer une page authentifiée dans le groupe `(connecte)`. Conserver les protections définies dans `msc/src/server/politiquesHttp.ts`.
- Compléter `msc/pages.json` pour les métadonnées et le sitemap lorsque la page doit être indexée.
- Placer les médias dans `msc/static/assets`. Définir le SCSS au niveau du composant ou du layout qui l’utilise.

Nommer les composants en PascalCase et ranger chaque composant partagé auprès des composants qui remplissent la même fonction.

## Vérifier

```bash
pnpm --filter @anssi-portail/msc typecheck
pnpm --filter @anssi-portail/msc lint
pnpm --filter @anssi-portail/msc build
git diff --check
```

Vérifier l'URL directe, la normalisation du slash final et la navigation depuis une autre page. Contrôler le contenu du HTML serveur, le titre, l'URL canonique et le fil d'Ariane. Tester l'hydratation et le rendu sur mobile et sur ordinateur. Ajouter des tests ciblés si le comportement change.
