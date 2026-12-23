import type { Page } from '../page';

export default {
  slug: '/securite',
  titre: 'Sécurité',
  description:
    "Consultez les informations d'homologation et les certifications de sécurité de MesServicesCyber, conformes aux référentiels de l'ANSSI.",
  modifiéLe: '2026-04-15',
  route: 'publique',
  composant: () => import('./Securite.svelte'),
} satisfies Page;
