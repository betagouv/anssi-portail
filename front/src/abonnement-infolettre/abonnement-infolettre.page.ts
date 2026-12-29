import type { Page } from '../page';

export default {
  slug: '/abonnement-infolettre',
  titre: "Abonnement à l'infolettre",
  description:
    "Abonnez-vous à la newsletter MesServicesCyber pour recevoir les dernières actualités sur les services et ressources de cybersécurité de l'ANSSI.",
  modifiéLe: '2026-04-03',
  route: 'publique',
  composant: () => import('./AbonnementInfolettre.svelte'),
} satisfies Page;
