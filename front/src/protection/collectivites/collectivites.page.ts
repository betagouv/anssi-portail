import type { Page } from '../../page';

export default {
  slug: '/collectivites',
  titre: 'Protéger ma collectivité',
  description:
    "Découvrez les services pour protéger votre collectivité contre les cybermenaces. Solutions adaptées aux collectivités territoriales, proposées par l'ANSSI.",
  route: 'publique',
  chargeurs: ['itemsCyber'],
  composant: () => import('./PresentationCollectivites.svelte'),
} satisfies Page;
