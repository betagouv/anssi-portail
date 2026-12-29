import type { Page } from '../../page';

export default {
  slug: '/hameconnage',
  titre: 'Hameçonnage : saurez-vous distinguer le mail légitime du faux ?',
  modifiéLe: '2026-10-20',
  route: 'publique',
  composant: () => import('./LandingHameconnage.svelte'),
} satisfies Page;
