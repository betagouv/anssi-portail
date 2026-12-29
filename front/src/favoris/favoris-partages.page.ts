import type { Page } from '../page';

export default {
  slug: '/favoris-partages',
  route: { type: 'personnalisée' },
  titre: 'Favoris partagés',
  description:
    'Consultez une sélection de services et ressources de cybersécurité partagée avec vous via MesServicesCyber.',
  noindex: true,
  chargeurs: ['itemsCyber'],
  composant: () => import('./FavorisPartages.svelte'),
} satisfies Page;
