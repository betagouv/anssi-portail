import type { Page } from '../page';

export default {
  slug: '/',
  titre: 'Accueil',
  description:
    "MesServicesCyber : la plateforme de l'ANSSI pour accéder gratuitement à des services, guides et outils de cybersécurité adaptés à votre organisation.",
  modifiéLe: '2026-08-25',
  route: { type: 'personnalisée', inclureDansSitemap: true },
  composant: () => import('./Accueil.svelte'),
} satisfies Page;
