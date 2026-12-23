import type { Page } from '../page';

export default {
  slug: '/creation-compte',
  titre: 'Création de compte',
  description:
    'Créez votre compte MesServicesCyber via ProConnect pour sauvegarder vos résultats de test de maturité et accéder à des recommandations personnalisées.',
  noindex: true,
  layout: 'sans-menu',
  route: 'publique',
  composant: () => import('./CreationCompte.svelte'),
} satisfies Page;
