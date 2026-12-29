import type { Page } from '../page';

export default {
  slug: '/sante',
  titre: 'Santé du service',
  noindex: true,
  route: 'publique',
  composant: () => import('./Sante.svelte'),
} satisfies Page;
