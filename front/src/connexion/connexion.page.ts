import type { Page } from '../page';

export default {
  slug: '/connexion',
  route: { type: 'personnalisée', inclureDansSitemap: true },
  titre: 'Connectez-vous ou créez votre compte',
  description:
    "Rejoignez notre programme d'accompagnement gratuit et protégez dès maintenant votre organisation contre les risques cyber les plus courants.",
  layout: 'sans-menu',
  composant: () => import('./Connexion.svelte'),
} satisfies Page;
