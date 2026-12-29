import type { Page } from '../../page';

export default {
  slug: '/vrai-faux',
  titre: 'Cyberattaques : saurez-vous démêler le vrai du faux ?',
  modifiéLe: '2026-09-02',
  route: 'publique',
  composant: () => import('./LandingVraiFaux.svelte'),
} satisfies Page;
