import type { Page } from '../page';

export default {
  slug: '/404',
  route: { type: 'personnalisée' },
  titre: 'Page introuvable',
  noindex: true,
  composant: () => import('./404.svelte'),
} satisfies Page;
