import type { Page } from '../../../page';

export default {
  slug: '/ma-maturite',
  route: 'connectée',
  id: 'maturite-utilisateur',
  titre: 'Votre maturité cyber',
  description:
    "Consultez vos résultats de test de maturité cyber et suivez la progression de votre organisation grâce aux recommandations personnalisées de l'ANSSI.",
  composant: () => import('./MaturiteUtilisateur.svelte'),
} satisfies Page;
