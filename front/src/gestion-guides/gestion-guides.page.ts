import type { Page } from '../page';

export default {
  slug: '/gestion-guides',
  route: 'connectée',
  titre: 'Ajout d’un document de guide',
  noindex: true,
  composant: () => import('./GestionGuide.svelte'),
} satisfies Page;
