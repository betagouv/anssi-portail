import type { Page } from '../page';

export default {
  slug: '/conseils-cyber',
  titre: 'Conseils cyber',
  modifiéLe: '2026-09-29',
  route: 'publique',
  chargeurs: ['article'],
  composant: () => import('./ConseilsCyber.svelte'),
} satisfies Page;
