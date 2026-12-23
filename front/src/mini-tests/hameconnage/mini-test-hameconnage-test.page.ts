import type { Page } from '../../page';

export default {
  slug: '/hameconnage/test',
  titre: 'Hameçonnage : saurez-vous distinguer le mail légitime du faux ?',
  noindex: true,
  route: 'publique',
  composant: () => import('./TestHameconnage.svelte'),
} satisfies Page;
