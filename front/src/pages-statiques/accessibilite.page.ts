import type { Page } from '../page';

export default {
  slug: '/accessibilite',
  titre: "Déclaration d'accessibilité",
  description:
    "Consultez la déclaration d'accessibilité de MesServicesCyber et notre engagement pour rendre la plateforme accessible à toutes et tous.",
  modifiéLe: '2026-08-11',
  route: 'publique',
  composant: () => import('./Accessibilite.svelte'),
} satisfies Page;
