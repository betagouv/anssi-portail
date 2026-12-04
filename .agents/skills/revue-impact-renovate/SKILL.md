---
name: revue-impact-renovate
description: >-
  Analyse une pull request Renovate (montée de version npm ou GitHub Actions) et poste
  un commentaire de synthèse sur les risques : contenu du changelog des dépendances concernées,
  breaking changes, usage réel dans le code d'anssi-portail (msc/, back/, webc-externes/, workflows),
  niveau de risque par dépendance. À utiliser quand on demande de « relire », « analyser »,
  « évaluer l'impact » ou « faire un résumé de risque » d'une PR Renovate, avant de la merger.
  Prend en argument un numéro ou une URL de PR ; sans argument, cible la PR de la branche courante.
---

# Revue d'impact d'une PR Renovate

Analyse le contenu réel d'une pull request Renovate (pas juste le numéro de version) et publie
un commentaire de synthèse sur GitHub pour aider à décider si elle peut être mergée sans risque.

Contexte projet : voir `AGENTS.md` à la racine et ceux des modules (monorepo pnpm : portail SvelteKit dans `msc/`, serveur Express/TypeScript et PostgreSQL dans
`back/`, web components dans
`webc-externes/`, utilitaires `mise-a-jour-financements/`, `comparaison-grist/`…).

Configuration Renovate : `renovate.json` à la racine. Managers activés : `npm` et `github-actions`. Certaines dépendances sont groupées (AWS SDK, Sentry,
typescript-eslint, Node.js, patchs npm) : une PR peut donc contenir **plusieurs dépendances**.

## 1. Identifier la PR

- Argument fourni (numéro ou URL) → l'utiliser directement.
- Sinon, PR associée à la branche courante : `gh pr view --json number,title,headRefName,author,url,body,files`.
- Pour lister toutes les PR Renovate ouvertes : `gh pr list --author 'app/renovate'`.

Vérifier que c'est bien une PR Renovate (`author.login` contenant `renovate`, ou
`headRefName` commençant par `renovate/`). Si ce n'est pas le cas, le signaler et demander
confirmation avant de continuer.

## 2. Extraire les montées de version

Récupérer le diff des fichiers de manifeste (pas les lockfiles, trop verbeux). Les versions
peuvent être dans n'importe quel `package.json` du monorepo **ou dans le `catalog:` de
`pnpm-workspace.yaml`** :

```bash
gh pr diff <numero> --name-only
gh pr diff <numero> | filterdiff -i '*package.json' -i '*pnpm-workspace.yaml' -i '*.github/workflows/*'
```

(à défaut de `filterdiff`, lire le diff complet en ignorant `pnpm-lock.yaml`).

Si seul le lockfile change (branche `…-lockfile`, plage `^` déjà compatible), la version
avant/après se lit dans le corps de la PR Renovate (`gh pr view <numero> --json body`).

Pour chaque dépendance, en déduire : nom, version avant → après, manager (npm / github-actions), workspace(s) concerné(s), type de montée (patch / mineure / majeure). S'il y a
beaucoup de dépendances (PR de groupe), toutes les traiter mais garder la synthèse concise.

## 3. Rechercher le changelog de chaque dépendance

Pour chaque dépendance :

- Trouver le dépôt source (`pnpm view <pkg> repository.url` ou le nom
  de l'action GitHub).
- Récupérer les notes de version entre l'ancienne et la nouvelle version : releases GitHub
  (`gh release list -R <owner>/<repo>` / `gh release view <tag> -R <owner>/<repo>`) ou
  `CHANGELOG.md`. Chercher spécifiquement : breaking changes, dépréciations, correctifs de
  sécurité (CVE).
- Si aucune information n'est trouvable, le mentionner explicitement plutôt que d'inventer un
  contenu.

## 4. Croiser avec l'usage réel dans le projet

Ne pas se contenter du changelog générique : vérifier si le projet utilise les API/comportements
concernés.

```bash
grep -rn --include='*.ts' --include='*.js' --include='*.svelte' --include='*.mjs' "'<pkg>" \
  --exclude-dir=node_modules --exclude-dir=.svelte-kit --exclude-dir=dist .
grep -rn '"<pkg>"' --include=package.json --exclude-dir=node_modules .
```

Pour un outil de dev (CLI dans les `scripts` d'un `package.json`), regarder les scripts et
fichiers de config qui l'appellent.
Pour une action GitHub, regarder le workflow concerné dans `.github/workflows/`.

Si le changelog mentionne un breaking change sur une fonction/config qui n'apparaît nulle part
dans le code du projet, le risque réel est plus faible que ce que le changelog seul suggère —
le dire explicitement dans la synthèse.

## 5. Évaluer le niveau de risque par dépendance

Trois niveaux : **faible / moyen / élevé**, en tenant compte de :

- type de montée (patch < mineure < majeure, mais un patch de sécurité critique peut être plus
  important à traiter vite qu'une mineure anodine),
- présence de breaking changes touchant du code effectivement utilisé,
- dépendance critique ou non (ex. SvelteKit, Knex, Svelte, Vite, SDK S3, Sentry vs. une
  lib de dev annexe),
- résultat de la CI sur la PR (`gh pr checks <numero>`).

## 6. Rédiger et poster le commentaire

Format du commentaire (une section par dépendance, concise) :

```markdown
## 🔍 Revue d'impact Renovate

### `<pkg>` : `<ancienne>` → `<nouvelle>` (patch|mineure|majeure)

**Risque : faible|moyen|élevé**

- Changelog : <résumé en 1-3 puces, ou "non trouvé">
- Usage dans le projet : <fichiers concernés ou "aucun usage direct trouvé">
- Recommandation : <mergeable directement | à tester manuellement avant merge | attendre/investiguer>
```

Terminer par une ligne de synthèse globale si plusieurs dépendances (ex. « Aucun risque majeur
identifié, mergeable après CI verte » ou « ⚠️ 1 dépendance à vérifier manuellement : `<pkg>` »).

**Avant de poster**, afficher le brouillon du commentaire à l'utilisatrice et attendre sa
confirmation (poster un commentaire sur une PR est une action visible par d'autres). Une fois
confirmé :

```bash
gh pr comment <numero> --body-file <fichier-temporaire-dans-le-scratchpad>
```
