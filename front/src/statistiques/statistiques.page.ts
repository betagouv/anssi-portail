import type { Page } from '../page';

export default {
  slug: '/statistiques',
  titre: 'Statistiques',
  description:
    "Découvrez les statistiques d'utilisation de MesServicesCyber et mesurez l'impact de la plateforme sur le renforcement de la cybersécurité en France.",
  modifiéLe: '2026-09-04',
  route: 'publique',
  composant: () => import('./Statistiques.svelte'),
} satisfies Page;
