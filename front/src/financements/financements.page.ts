import type { Page } from '../page';

export default {
  slug: '/financements',
  id: 'financements',
  titre: 'Financements Cyber',
  description:
    'Découvrez les aides et dispositifs de financement disponibles pour aider votre organisation à mettre en place des solutions de cybersécurité.',
  modifiéLe: '2025-08-21',
  route: { type: 'personnalisée', inclureDansSitemap: true },
  chargeurs: ['financements'],
  composant: () => import('./Financements.svelte'),
} satisfies Page;
