import type { Page } from '../page';

export default {
  slug: '/contacts',
  id: 'contacts',
  titre: 'Contacts utiles',
  description:
    "Contactez l'équipe MesServicesCyber pour toute question sur la plateforme ou les services de cybersécurité proposés par l'ANSSI et ses partenaires.",
  modifiéLe: '2026-07-27',
  route: 'publique',
  chargeurs: ['contacts'],
  composant: () => import('./Contacts.svelte'),
} satisfies Page;
