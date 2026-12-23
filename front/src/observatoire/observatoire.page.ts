import type { Page } from '../page';

export default {
  slug: '/observatoire',
  titre: 'Observatoire',
  description:
    'Consultez l’Observatoire de la cybersécurité des organisations : La menace, la maturité et l’engagement des organisations françaises dans leur sécurisation.',
  modifiéLe: '2026-11-23',
  route: 'publique',
  composant: async () => {
    if (!import.meta.env.SSR) await import('@graphiques/dsfrChart');
    return import('./Observatoire.svelte');
  },
} satisfies Page;
