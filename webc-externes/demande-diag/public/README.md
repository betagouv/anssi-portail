# Installation

## WordPress

Télécharger le fichier `demande-diag.php` en fonction de l'envrionnement cible :

<details>
<summary>Démo</summary>

> https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.1.2/demo/demande-diag.php

</details>

<details open>
<summary>Prod</summary>

> https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.1.2/prod/demande-diag.php

</details>

Copier le fichier `demande-diag.php` dans le répertoire `wp-content/themes/<votre-thème>/lab-anssi`
de votre installation WordPress.

Ouvrir le fichier `wp-content/themes/<votre-thème>/functions.php` et ajouter cette ligne à la fin :

```php
require_once( get_stylesheet_directory() . '/lab-anssi/demande-diag.php' );
```

## Intégration dans les pages HTML

Dans la balise `<head>` de la page, ajouter les feuilles de style et scripts nécessaires (remplacer `prod` par `demo`
pour l'environnement de démonstration) :

```html
<link
  rel="stylesheet"
  href="https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com/2.2.0/dsfr-variables.css"
/>
<link
  rel="stylesheet"
  href="https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com/2.2.0/dsfr-icons.css"
/>
<script
  defer
  src="https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com/2.2.0/lab-anssi-ui-kit.iife.js"
></script>
<link
  rel="stylesheet"
  href="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.1.2/prod/demande-diag.css"
/>
<script
  defer
  src="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.1.2/prod/demande-diag.iife.js"
></script>
```

Les feuilles `dsfr-variables.css` et `dsfr-icons.css` du ui-kit sont toutes deux nécessaires : sans `dsfr-icons.css`,
les icônes des boutons ne s'affichent pas.

Dans le `<body>`, à l'endroit où afficher le composant :

```html
<lab-anssi-demande-diagnostic></lab-anssi-demande-diagnostic>
```

Pour ajouter un SIRET d’aidant, utile pour flécher la demande d’aide :

```html
<lab-anssi-demande-diagnostic siret-aidant="01234..."></lab-anssi-demande-diagnostic>
```
