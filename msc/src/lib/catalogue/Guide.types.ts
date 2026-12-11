import type { BesoinCyber, Item } from './Catalogue.types.js';

export enum CollectionGuide {
  LES_ESSENTIELS = 'Les essentiels',
  LES_FONDAMENTAUX = 'Les fondamentaux',
  CRISE_CYBER = 'Crise cyber',
  GESTION_DES_RISQUES_CYBER = 'Gestion des risques cyber',
  SUPERVISION_DE_SECURITE = 'Supervision de sécurité',
  REMEDIATION = 'Remédiation',
  IA = 'Intelligence artificielle',
  SYSTEMES_INDUSTRIELS = 'Systèmes industriels',
  CRYPTOGRAPHIE = 'Cryptographie',
  AUTRE = 'Autre',
}
export enum Langue {
  FR = 'FR',
  EN = 'EN',
}
export interface GuideDocumentaire {
  id: string;
  nom: string;
  description: string;
  langue: keyof typeof Langue;
  collections: string[];
  image: {
    petite: string;
    grande: string;
  } | null;
  documents: { libelle: string; url: string }[];
  dateMiseAJour: string;
  thematique: string;
  besoins: `${BesoinCyber}`[];
  lienCourt?: string;
}

export interface Guide extends Item, GuideDocumentaire {
  type: 'Guide';
  illustration: { petite: string; grande: string };
  dateMiseAJourFormatee: string;
}
