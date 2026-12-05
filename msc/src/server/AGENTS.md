# Serveur du portail

Depuis la racine du dépôt, `pnpm dev` lance PostgreSQL, les migrations, le serveur Node et Vite. Après `pnpm build`, `pnpm start` applique les migrations compilées et démarre le serveur.

## Organisation dans le paquet msc

- `src/serveur.ts` initialise les adaptateurs, câble le bus et démarre le serveur HTTP.
- `src/server/http/` configure les sessions, les en-têtes HTTP et les redirections des anciennes URL. Son gestionnaire transmet à SvelteKit le contexte créé pour chaque requête par `src/server/contexteRequete.ts`. Les routes HTTP vivent dans `src/routes/`.
- `src/server/application/<fonctionnalité>/` orchestre les lectures et écritures partagées. Les opérations reçoivent des données typées et renvoient leur résultat. Les routes `+server.ts` valident la requête et construisent la réponse HTTP. Garder à côté de la route les schémas propres à son protocole.
- `src/server/metier/` porte les règles métier. Les adaptateurs dans `src/server/infra/` assurent la persistance PostgreSQL et les échanges avec les services externes. Le bus dans `src/server/bus/` distribue les événements.
- Les tests unitaires du serveur suivent `src/server/` dans `tests/server/`. Les tests HTTP des pages et des API suivent `src/routes/` dans `tests/routes/` et utilisent `tests/support/fauxObjets.ts`. Pour lancer ces tests après construction du site, utiliser `pnpm --filter @anssi-portail/msc exec vitest run --project serveur`.

## Migrations et administration

Knex utilise `msc/knexfile.ts` et les migrations de [msc/migrations](../../migrations/README.md). Depuis la racine, `pnpm migre-bdd` applique les migrations TypeScript. En production, `pnpm --filter @anssi-portail/msc migre-bdd:clever` utilise les migrations compilées dans `msc/dist/node/migrations/`.

`pnpm admin:dev` ouvre la console d’administration TypeScript. Après construction, `pnpm admin` ouvre la version compilée. Les opérations sont définies dans `msc/commandes/admin/consoleAdministration.ts`.

```js
await admin.sauvegardeLesEmpreintesDesSecretsDeHachage()
await admin.migreTousLesHaches(2, 'nouveauSel')
await admin.remplaceLaCleDeChiffrement('ancienneCle', 'nouvelleCle')
```

La commande `pnpm observatoire` exécute la tâche compilée de mise à jour des données. Les paramètres de connexion, les secrets de hachage et les variables des services externes sont documentés dans `.env.template`.

## Session et navigation

Le contexte vérifie le JWT une fois par requête et partage la recherche de l’utilisateur entre les opérations qui en ont besoin. Une opération ouverte aux visiteurs et personnalisée pour les utilisateurs connectés appelle `locals.vérifieSessionFacultative()` avant de lire les données. Un jeton expiré efface la session et permet de continuer anonymement. Un jeton invalide entraîne un `401`.

Les hooks serveur composés par `sequence` traitent le prévol CORS, l’accès par groupe de `event.route.id`, les effets de navigation puis le rendu. Les opérations métier vérifient les permissions propres à leurs ressources, notamment le MFA pour les documents des guides.
