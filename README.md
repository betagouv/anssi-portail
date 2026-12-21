# Site du portail de l'ANSSI

## Architecture

Express rend les pages Svelte sur le serveur. Vite compile la racine cliente, le rendu serveur et les styles. Chaque domaine déclare ses pages dans des fichiers `*.page.ts` sous `front/src/`.

## Développement

Voir le [guide de développement](DEVELOPER.md) pour installer la toolchain, initialiser l'application, la démarrer en local et la construire.

## Exploitation

Procédures de production :

- [re-hachage des données avec un nouveau sel](docs/exploitation/re-hachage-donnees-avec-nouveau-sel.md) ;
- [rotation de la clé de chiffrement](/docs/exploitation/rotation-cle-chiffrement.md).
