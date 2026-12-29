import type { Page } from '../page';

export default {
  slug: '/generateur-pssi',
  route: 'connectée',
  titre: 'Générateur de PSSI',
  composant: () => import('./GenerateurPssi.svelte'),
} satisfies Page;
