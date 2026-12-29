import type { Page } from '../page';

export default {
  slug: '/500',
  route: { type: 'personnalisée' },
  titre: 'Page indisponible',
  noindex: true,
  composant: () => import('./500.svelte'),
} satisfies Page;
