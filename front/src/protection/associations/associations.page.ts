import type { Page } from '../../page';

export default {
  slug: '/associations',
  titre: 'Protéger mon association',
  description:
    'Découvrez les services et ressources pour protéger votre association contre les cybermenaces. Solutions adaptées aux besoins spécifiques du monde associatif.',
  modifiéLe: '2026-08-18',
  route: 'publique',
  composant: () => import('./PresentationAssociations.svelte'),
} satisfies Page;
