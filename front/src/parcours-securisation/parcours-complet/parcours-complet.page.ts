import type { Page } from '../../page';

export default {
  slug: '/parcours-complet',
  route: { type: 'personnalisée' },
  titre: 'Parcours de sécurisation',
  composant: () => import('./ParcoursComplet.svelte'),
} satisfies Page;
