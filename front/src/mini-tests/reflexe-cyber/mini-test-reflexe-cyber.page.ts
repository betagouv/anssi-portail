import type { Page } from '../../page';

export default {
  slug: '/reflexes-cyber-en-ligne',
  titre: 'Réflexe cyber : Comment réagirez-vous en cas de cyberattaque ?',
  modifiéLe: '2026-09-14',
  route: 'publique',
  composant: () => import('./LandingReflexeCyber.svelte'),
} satisfies Page;
