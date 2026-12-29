import type { Page } from '../page';

export default {
  slug: '/niveaux-maturite',
  titre: '5 niveaux de maturité cyber',
  description:
    'Comprenez les 5 niveaux de maturité cyber et identifiez où se situe votre organisation pour progresser vers une sécurité numérique renforcée.',
  modifiéLe: '2025-09-22',
  route: 'publique',
  composant: () => import('./NiveauxMaturite.svelte'),
} satisfies Page;
