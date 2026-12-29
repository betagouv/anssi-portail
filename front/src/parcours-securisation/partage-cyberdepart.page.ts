import type { Page } from '../page';

export default {
  slug: '/partage-cyberdepart',
  route: 'publique',
  titre: 'Mon organisation a pris son Cyberdépart !',
  description:
    'Mon organisation agit pour sa cybersécurité en suivant le parcours de sécurisation proposé sur MesServicesCyber.',
  image: '/assets/images/banniere-cyberdepart-generique.png',
  noindex: true,
  composant: () => import('./PartageCyberdepart.svelte'),
} satisfies Page;
