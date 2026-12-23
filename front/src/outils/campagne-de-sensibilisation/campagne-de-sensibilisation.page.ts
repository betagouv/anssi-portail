import type { Page } from '../../page';

export default {
  slug: '/campagne-de-sensibilisation',
  route: 'connectée',
  titre: 'Campagne de sensibilisation à personnaliser',
  description:
    "Bénéficiez d'un plan de sensibilisation avec des thématiques (affiches et courriels) à déployer au rythme de votre organisation.",
  composant: () => import('./CampagneDeSensibilisation.svelte'),
} satisfies Page;
