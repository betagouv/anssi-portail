import type { Page } from '../page';

export default {
  slug: '/parcours-securisation',
  titre: 'Protéger mon organisation contre les cyberattaques',
  modifiéLe: '2026-09-10',
  route: 'publique',
  composant: () => import('./LandingParcoursSecurisation.svelte'),
} satisfies Page;
