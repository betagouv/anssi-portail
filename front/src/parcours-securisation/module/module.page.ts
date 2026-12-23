import type { Page } from '../../page';

export default {
  slug: '/modules',
  route: { type: 'personnalisée' },
  titre: 'Module',
  composant: () => import('./Module.svelte'),
} satisfies Page;
