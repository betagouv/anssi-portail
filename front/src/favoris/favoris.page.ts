import type { Page } from '../page';

export default {
  slug: '/favoris',
  route: 'connectée',
  id: 'favoris',
  titre: 'Vos favoris',
  description:
    'Retrouvez les services et ressources de cybersécurité que vous avez sauvegardés dans vos favoris sur MesServicesCyber.',
  chargeurs: ['itemsCyber'],
  composant: () => import('./MesFavoris.svelte'),
} satisfies Page;
