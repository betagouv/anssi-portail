import type { Page } from '../page';

export default {
  slug: '/tableau-de-bord',
  route: 'connectée',
  titre: 'Tableau de bord',
  chargeurs: ['itemsCyber'],
  composant: () => import('./TableauDeBord.svelte'),
} satisfies Page;
