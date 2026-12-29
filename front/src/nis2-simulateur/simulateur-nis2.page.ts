import type { Page } from '../page';

export default {
  slug: '/simulateur-nis2',
  id: 'simulateur-nis2',
  titre: 'Simulateur NIS2',
  description:
    'Utilisez le simulateur NIS2 pour évaluer si votre organisation est concernée par la directive et identifier vos obligations de mise en conformité.',
  modifiéLe: '2026-04-03',
  route: 'publique',
  composant: () => import('./SimulateurNis2.svelte'),
} satisfies Page;
