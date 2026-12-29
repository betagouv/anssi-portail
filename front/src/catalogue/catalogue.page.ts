import type { Page } from '../page';

export default {
  slug: '/catalogue',
  id: 'catalogue',
  titre: 'Les services et ressources cyber',
  description:
    "Explorez le catalogue complet des services et ressources de cybersécurité proposés par l'ANSSI et ses partenaires, adaptés à tous les niveaux de maturité.",
  route: 'publique',
  chargeurs: ['catalogue'],
  composant: () => import('./Catalogue.svelte'),
} satisfies Page;
