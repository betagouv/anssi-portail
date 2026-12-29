import type { Page } from '../../../page';

export default {
  slug: '/vrai-faux/quiz',
  titre: 'Vrai ou faux',
  noindex: true,
  route: 'publique',
  composant: () => import('./QuizVraiFaux.svelte'),
} satisfies Page;
