import { BesoinCyber, DroitAcces, Source, Typologie, type ItemCyber } from '@catalogue/Catalogue.types';
import { CollectionGuide, type Guide } from '@catalogue/Guide.types';

export const mss = (): ItemCyber => ({
  type: 'ItemCyber',
  besoins: [BesoinCyber.SECURISER],
  titreHtml: 'Fiche cyber',
  modifiéLe: '2025-01-01',
  id: '/services/mss',
  typologie: Typologie.SERVICE,
  nom: 'mss',
  description: 'Pour sécuriser',
  illustration: 'mss.avif',
  lienInterne: 'https://...',
  lienExterne: 'https://...',
  sources: [Source.ANSSI, Source.INNOVATION_ANSSI],
  droitsAcces: [DroitAcces.ENTITES_PUBLIQUES],
});

export const demainSpecialisteCyber = (): ItemCyber => ({
  type: 'ItemCyber',
  besoins: [BesoinCyber.SE_FORMER],
  titreHtml: 'Fiche cyber',
  modifiéLe: '2025-01-01',
  id: '/services/demainspecialistecyber',
  typologie: Typologie.SERVICE,
  nom: 'DemainSpécialisteCyber',
  description: 'Former…',
  illustration: 'mss.avif',
  lienInterne: 'https://...',
  lienExterne: 'https://...',
  sources: [Source.ANSSI, Source.INNOVATION_ANSSI],
  droitsAcces: [DroitAcces.ACCES_LIBRE],
});

export const monEspaceNIS2 = (): ItemCyber => ({
  type: 'ItemCyber',
  besoins: [BesoinCyber.SECURISER],
  titreHtml: 'Fiche cyber',
  modifiéLe: '2025-01-01',
  id: '/services/mon-espace-nis2',
  typologie: Typologie.SERVICE,
  nom: 'MonEspaceNIS2',
  description: 'Se notifier et être guidé dans sa mise en conformité avec la directive NIS 2',
  illustration: 'nis2.avif',
  lienInterne: 'https://nis2',
  lienExterne: 'https://...',
  sources: [Source.ANSSI, Source.INNOVATION_ANSSI],
  droitsAcces: [DroitAcces.ACCES_LIBRE, DroitAcces.REGULES_NIS2],
});

export const livretEnJeux = (): ItemCyber => ({
  type: 'ItemCyber',
  besoins: [BesoinCyber.SE_FORMER],
  titreHtml: 'Fiche cyber',
  modifiéLe: '2025-01-01',
  id: '/ressources/livret-cyber-enjeux',
  typologie: Typologie.OUTIL,
  nom: 'enjeux',
  description: '',
  illustration: 'livret.avif',
  lienInterne: 'https://...',
  lienExterne: 'https://...',
  sources: [Source.ANSSI],
  droitsAcces: [DroitAcces.ACCES_LIBRE],
});

export const guidesTechniques = (): ItemCyber => ({
  type: 'ItemCyber',
  besoins: [BesoinCyber.SECURISER],
  titreHtml: 'Fiche cyber',
  modifiéLe: '2025-01-01',
  id: '/ressources/guides-techniques',
  typologie: Typologie.CONTENU,
  nom: 'Guides techniques',
  description: '',
  illustration: 'guide.avif',
  lienInterne: 'https://...',
  lienExterne: 'https://...',
  sources: [Source.ANSSI],
  droitsAcces: [DroitAcces.ACCES_LIBRE],
});

export const kitCyber = (): ItemCyber => ({
  type: 'ItemCyber',
  besoins: [BesoinCyber.ETRE_SENSIBILISE],
  titreHtml: 'Fiche cyber',
  modifiéLe: '2025-01-01',
  id: '/ressources/kit-cyber',
  typologie: Typologie.CONTENU,
  nom: 'KIT CYBER',
  description: '',
  illustration: 'kit.avif',
  lienInterne: 'https://...',
  lienExterne: 'https://...',
  sources: ['Gendarmerie'],
  droitsAcces: [DroitAcces.ACCES_LIBRE],
});

export const guideZeroTrust: Guide = {
  type: 'Guide',
  id: 'zero-trust',
  nom: 'Zero Trust',
  description: "Les fondamentaux du modèle Zero Trust pour sécuriser les systèmes d'information",
  illustration: {
    petite: 'http://localhost/anssi-fondamentaux-zero-trust-v1_publication.jpg',
    grande: 'http://localhost/anssi-fondamentaux-zero-trust-v1_publication.jpg',
  },
  langue: 'FR',
  collections: [CollectionGuide.LES_ESSENTIELS],
  image: {
    grande: '',
    petite: '',
  },
  lienInterne: '/guides/zero-trust',
  sources: ['ANSSI'],
  documents: [],
  dateMiseAJour: '20 Juin 2025',
  dateMiseAJourFormatee: '20 Juin 2025',
  thematique: 'Les essentiels',
  besoins: [BesoinCyber.ETRE_SENSIBILISE, BesoinCyber.SE_FORMER],
};

export const guideDevsecops: Guide = {
  type: 'Guide',
  id: 'devsecops',
  nom: 'DevSecOps',
  description: 'Intégrer la sécurité dans les pratiques DevOps pour renforcer la sécurité du développement logiciel',
  illustration: {
    petite: 'http://localhost/anssi_essentiels_devsecops_v1.jpg',
    grande: 'http://localhost/anssi_essentiels_devsecops_v1.jpg',
  },
  langue: 'FR',
  collections: [CollectionGuide.LES_FONDAMENTAUX],
  image: {
    grande: '',
    petite: '',
  },
  lienInterne: '/guides/devsecops',
  sources: ['ANSSI'],
  documents: [],
  dateMiseAJour: '13 Mars 2024',
  dateMiseAJourFormatee: '13 Mars 2024',
  thematique: 'Les essentiels',
  besoins: [],
};

export const guideDevsecopsEN: Guide = {
  type: 'Guide',
  id: 'devsecops',
  nom: 'DevSecOps',
  description: 'Integrating security into DevOps practices to enhance software development security',
  illustration: {
    petite: 'http://localhost/anssi_essentiels_devsecops_v1.jpg',
    grande: 'http://localhost/anssi_essentiels_devsecops_v1.jpg',
  },
  langue: 'EN',
  collections: [CollectionGuide.LES_ESSENTIELS],
  image: {
    grande: '',
    petite: '',
  },
  lienInterne: '/guides/en/devsecops',
  sources: ['ANSSI'],
  documents: [],
  dateMiseAJour: '26 September 2024',
  dateMiseAJourFormatee: '26 September 2024',
  thematique: 'Les essentiels',
  besoins: [],
};
