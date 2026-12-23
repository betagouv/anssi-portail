import type { Page } from '../page';

export default {
  slug: '/integrer-webc',
  titre: 'Intégrer nos dispositifs',
  description:
    'Enrichissez votre site avec des outils et services cyber gratuits, simples à intégrer et accessibles à tous.',
  modifiéLe: '2026-10-23',
  route: 'publique',
  composant: () => import('./IntegrerWebC.svelte'),
} satisfies Page;
