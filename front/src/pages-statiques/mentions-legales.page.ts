import type { Page } from '../page';

export default {
  slug: '/mentions-legales',
  titre: 'Mentions légales',
  description:
    'Consultez les mentions légales de MesServicesCyber : éditeur, hébergeur, propriété intellectuelle et informations légales obligatoires.',
  modifiéLe: '2026-04-27',
  route: 'publique',
  composant: () => import('./MentionsLegales.svelte'),
} satisfies Page;
