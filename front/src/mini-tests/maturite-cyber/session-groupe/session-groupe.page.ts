import type { Page } from '../../../page';

export default {
  slug: '/session-groupe',
  titre: 'Session de groupe',
  description:
    'Évaluez la maturité cyber de votre organisation en groupe : réalisez un test collectif de 5 minutes et obtenez des recommandations adaptées à votre équipe.',
  modifiéLe: '2026-07-24',
  route: 'publique',
  composant: () => import('./SessionGroupe.svelte'),
} satisfies Page;
