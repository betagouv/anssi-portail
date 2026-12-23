import type { Page } from '../../../page';

export default {
  slug: '/test-maturite',
  titre: 'Test de maturité cyber',
  description:
    'Évaluez la maturité cyber de votre organisation en 5 minutes avec le test ANSSI. Obtenez des recommandations personnalisées pour améliorer votre sécurité.',
  image: '/assets/images/test-maturite/personne-avec-micro-consultant-des-sites-cyber.png',
  modifiéLe: '2026-08-13',
  route: 'publique',
  composant: () => import('./TestMaturite.svelte'),
} satisfies Page;
