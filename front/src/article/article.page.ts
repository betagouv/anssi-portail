import type { Page } from '../page';

export default {
  slug: '/kit-relais',
  id: 'article',
  titre: '👋 Le kit relais',
  route: 'publique',
  chargeurs: ['kitRelais'],
  composant: () => import('./Article.svelte'),
} satisfies Page;
