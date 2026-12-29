import type { Page } from '../page';

export default {
  slug: '/confidentialite',
  titre: 'Politique de confidentialité',
  description:
    "Découvrez comment l'ANSSI collecte et protège vos données personnelles sur MesServicesCyber, conformément au RGPD et à la loi Informatique et Libertés.",
  modifiéLe: '2026-05-13',
  route: 'publique',
  composant: () => import('./Confidentialite.svelte'),
} satisfies Page;
