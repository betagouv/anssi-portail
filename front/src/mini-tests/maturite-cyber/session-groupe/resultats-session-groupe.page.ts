import type { Page } from '../../../page';

export default {
  slug: '/resultats-session-groupe',
  titre: 'Résultats de session de groupe',
  description:
    'Analysez les résultats de votre session de test de maturité cyber en groupe pour définir ensemble votre stratégie de cybersécurité.',
  noindex: true,
  route: 'publique',
  composant: () => import('./ResultatsSessionGroupe.svelte'),
} satisfies Page;
