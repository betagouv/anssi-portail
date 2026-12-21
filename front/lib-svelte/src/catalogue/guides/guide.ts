import type { CouleurDeBadge } from '@ui/badge.type';

import type { GuideInitial } from '../donneesCatalogue';
import type { CollectionGuide, Guide } from '../Guide.types';

export const decodeEntitesHtml = (chaine: string) => {
  return chaine.replaceAll('&#039;', "'");
};

export const laCouleurDuBadgeSelonLaCollection = (collection: string): CouleurDeBadge => {
  const couleursTypes: Record<string, CouleurDeBadge> = {
    'Crise cyber': 'yellow-tournesol',
    'Gestion des risques cyber': 'pink-tuile',
    'Les essentiels': 'blue-cumulus',
    'Les fondamentaux': 'purple-glycine',
    Remédiation: 'pink-tuile',
    'Supervision de sécurité': 'beige-gris-galet',
    'Intelligence artificielle': 'green-tilleul-verveine',
    'Systèmes industriels': 'green-bourgeon',
    Cryptographie: 'green-emeraude',
    Autre: 'brown-opera',
  } satisfies Record<CollectionGuide, CouleurDeBadge>;

  return Object.hasOwn(couleursTypes, collection) ? couleursTypes[collection] : 'purple-glycine';
};

export const guidePourCarteItem = (guide: GuideInitial): Guide => ({
  ...guide,
  id: '/guides/' + guide.id,
  type: 'Guide' as const,
  illustration: {
    petite: guide.image?.petite ?? '/assets/images/image-generique.avif',
    grande: guide.image?.grande ?? '/assets/images/image-generique.avif',
  },
  sources: ['ANSSI'],
  dateMiseAJourFormatee: new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
  }).format(new Date(guide.dateMiseAJour)),
});
