import type { Page } from '../page';

export default {
  slug: '/nis2',
  id: 'page-directive-nis2',
  titre: 'NIS 2',
  description:
    'Découvrez les services et ressources pour vous conformer à la directive NIS2. MesServicesCyber vous accompagne dans votre mise en conformité réglementaire.',
  modifiéLe: '2026-08-28',
  route: 'publique',
  chargeurs: ['itemsCyber', 'exigences'],
  composant: () => import('./PageNis2.svelte'),
} satisfies Page;
