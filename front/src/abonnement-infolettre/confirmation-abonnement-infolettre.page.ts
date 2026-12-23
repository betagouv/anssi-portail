import type { Page } from '../page';

export default {
  slug: '/confirmation-abonnement-infolettre',
  titre: "Abonnement à l'infolettre",
  noindex: true,
  route: 'publique',
  composant: () => import('./ConfirmationAbonnementInfolettre.svelte'),
} satisfies Page;
