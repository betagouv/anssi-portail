import type { Page } from '../page';

export default {
  slug: '/parcours-cyberdepart',
  titre: 'Parcours Cyberdépart - Votre cybersécurité décolle en 12 mesures',
  modifiéLe: '2026-08-18',
  route: 'publique',
  composant: () => import('./LandingParcoursCyberdepart.svelte'),
} satisfies Page;
