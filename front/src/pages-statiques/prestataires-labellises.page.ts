import type { Page } from '../page';

export default {
  slug: '/prestataires-labellises',
  id: 'prestataires-labellises',
  titre: 'Prestataires qualifiés et labellisés',
  description:
    "Trouvez des prestataires qualifiés et labellisés par l'ANSSI pour vous accompagner dans la mise en place de solutions de cybersécurité adaptées.",
  modifiéLe: '2026-09-10',
  route: 'publique',
  composant: () => import('./prestataires-labellises/PrestatairesLabellises.svelte'),
} satisfies Page;
