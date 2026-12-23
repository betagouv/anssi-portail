import type { Page } from '../page';

export default {
  slug: '/cyberdepart/diagnostic-gratuit',
  id: 'demande-aide-mon-aide-cyber',
  titre: 'Le diagnostic cyberdépart',
  description:
    'Lancez-vous dans la cybersécurité avec CyberDépart : un diagnostic gratuit de 1h30 réalisé par des aidants MonAideCyber pour sécuriser votre organisation.',
  modifiéLe: '2026-10-16',
  route: 'publique',
  composant: () => import('./DemandeAideMAC.svelte'),
} satisfies Page;
