import type { Page } from '../../page';

export default {
  slug: '/entreprises',
  titre: 'Protéger mon entreprise',
  description:
    "Découvrez les services et ressources pour protéger votre entreprise contre les cybermenaces. Solutions adaptées aux TPE, PME et ETI proposées par l'ANSSI.",
  modifiéLe: '2026-08-18',
  route: 'publique',
  composant: () => import('./PresentationEntreprises.svelte'),
} satisfies Page;
