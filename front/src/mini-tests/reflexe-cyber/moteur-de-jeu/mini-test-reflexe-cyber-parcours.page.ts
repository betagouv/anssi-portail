import type { Page } from '../../../page';

export default {
  slug: '/reflexes-cyber-en-ligne/parcours',
  titre: 'Réflexe cyber',
  noindex: true,
  route: 'publique',
  composant: () => import('./ParcoursReflexeCyber.svelte'),
} satisfies Page;
