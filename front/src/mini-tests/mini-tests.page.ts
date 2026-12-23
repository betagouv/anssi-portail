import type { Page } from '../page';

export default {
  slug: '/faire-le-test',
  titre: 'Faire le test !',
  modifiéLe: '2026-09-11',
  route: 'publique',
  composant: () => import('./MiniTests.svelte'),
} satisfies Page;
