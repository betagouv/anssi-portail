import type { Page } from '../page';

export default {
  slug: '/403',
  route: { type: 'personnalisée' },
  titre: 'Accès refusé',
  noindex: true,
  composant: () => import('./403.svelte'),
} satisfies Page;
