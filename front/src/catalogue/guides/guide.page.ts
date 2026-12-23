import type { Page } from '../../page';

export default {
  slug: '/guides',
  route: { type: 'personnalisée' },
  titre: 'Guides ANSSI',
  chargeurs: ['guide'],
  composant: () => import('./Guide.svelte'),
} satisfies Page;
