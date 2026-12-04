## Pour créer une nouvelle migration

Depuis la racine du dépôt, exécuter la commande suivante.

```shell
$ node --env-file=.env --import tsx ./msc/node_modules/knex/bin/cli.js migrate:make <nom-de-la-migration> --knexfile msc/knexfile.ts
```

en remplaçant <nom-de-la-migration> par le nom de la migration
