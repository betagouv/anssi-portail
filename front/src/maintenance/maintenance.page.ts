import type { Page } from '../page';

export default {
  slug: '/maintenance',
  route: { type: 'personnalisée' },
  titre: 'Maintenance',
  layout: 'sans-menu',
  composant: () => import('./Maintenance.svelte'),
} satisfies Page;
