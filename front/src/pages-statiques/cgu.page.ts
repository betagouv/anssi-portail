import type { Page } from '../page';

export default {
  slug: '/cgu',
  titre: "Conditions générales d'utilisation",
  description:
    "Consultez les conditions générales d'utilisation de MesServicesCyber : droits, responsabilités et règles d'usage de la plateforme.",
  modifiéLe: '2025-03-05',
  route: 'publique',
  composant: () => import('./Cgu.svelte'),
} satisfies Page;
