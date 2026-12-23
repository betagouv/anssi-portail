import type { Page } from '../page';

export default {
  slug: '/parcours-securisation-complet',
  titre: 'Parcours de sécurisation complet - Engagez votre organisation dans une démarche cyber complète',
  modifiéLe: '2026-09-10',
  route: 'publique',
  composant: () => import('./LandingParcoursSecurisationComplet.svelte'),
} satisfies Page;
