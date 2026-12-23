import type { Page } from '../../page';

export default {
  slug: '/mesures',
  route: { type: 'personnalisée' },
  titre: 'Mesure de sécurité',
  composant: () => import('./Mesure.svelte'),
} satisfies Page;
