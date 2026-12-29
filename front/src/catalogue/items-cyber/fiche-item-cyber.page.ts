import type { Page } from '../../page';

export default {
  slug: '/fiche-item-cyber',
  chargeurs: ['itemCyber'],
  route: { type: 'personnalisée' },
  composant: () => import('./ItemCyber.svelte'),
} satisfies Page;
