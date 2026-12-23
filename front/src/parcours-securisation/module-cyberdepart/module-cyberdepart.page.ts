import type { Page } from '../../page';

export default {
  slug: '/module-cyberdepart',
  route: { type: 'personnalisée' },
  titre: 'Cyberdépart : agir pour votre cybersécurité',
  composant: () => import('./ModuleCyberdepart.svelte'),
} satisfies Page;
