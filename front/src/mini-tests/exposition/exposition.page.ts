import type { Page } from '../../page';

export default {
  slug: '/exposition',
  titre: 'Mon organisation est-elle exposée aux cyberattaques ?',
  modifiéLe: '2026-09-10',
  route: 'publique',
  composant: () => import('./ExpositionCyberattaques.svelte'),
} satisfies Page;
