import type { Page } from '../page';

export default {
  slug: '/a-propos',
  titre: 'À propos',
  description:
    "Découvrez MesServicesCyber, la plateforme de l'ANSSI qui centralise services, guides et outils gratuits pour renforcer la cybersécurité des organisations.",
  modifiéLe: '2026-06-16',
  route: 'publique',
  composant: () => import('./APropos.svelte'),
} satisfies Page;
