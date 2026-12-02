# Installation

## WordPress

Télécharger le fichier `mini-test-reflexes-cyber.php` en fonction de l’environnement cible :

<details>
<summary>Démo</summary>

> https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.0/demo/mini-test-reflexes-cyber.php

</details>

<details open>
<summary>Prod</summary>

> https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.0/prod/mini-test-reflexes-cyber.php

</details>

Copier le fichier `mini-test-reflexes-cyber.php` dans le répertoire `wp-content/themes/<votre-thème>/lab-anssi`
de votre installation WordPress.

Ouvrir le fichier `wp-content/themes/<votre-thème>/functions.php` et ajouter cette ligne à la fin :

```php
require_once( get_stylesheet_directory() . '/lab-anssi/mini-test-reflexes-cyber.php' );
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
  href="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.0/prod/mini-test-reflexes-cyber.css"
/>
<script
  defer
  src="https://messervicescyber-web-components.cellar-c2.services.clever-cloud.com/1.0.0/prod/mini-test-reflexes-cyber.iife.js"
></script>
```

Les feuilles `dsfr-variables.css` et `dsfr-icons.css` du ui-kit sont toutes deux nécessaires : sans `dsfr-icons.css`,
les icônes des boutons ne s'affichent pas.

Dans le `<body>`, à l'endroit où afficher le composant :

```html
<lab-anssi-mini-test-reflexes-cyber></lab-anssi-mini-test-reflexes-cyber>
```
