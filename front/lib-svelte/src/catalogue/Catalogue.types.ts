export type IdItem = string;

export interface Item {
  type: 'ItemCyber' | 'Guide';
  id: IdItem;
  nom: string;
  sources?: string[];
  lienInterne?: string;
  tagsSpecifiques?: string[];
}

export interface ItemCyber extends Item {
  type: 'ItemCyber';
  typologie: Typologie;
  besoins: Exclude<BesoinCyber, BesoinCyber.TOUS>[];
  description: string;
  droitsAcces: DroitAcces[];
  lienExterne?: string;
  titreHtml: string;
  modifiéLe: string;
  contenuHtml?: string;
  cibleHtml?: string;
  metaDescription?: string;
  liens?: {
    catégorie: 'accompagnement' | 'commencer';
    titre: string;
    lien: string;
    illustration: string;
    video?: boolean;
  }[];
  illustration: string;
}

export enum BesoinCyber {
  REAGIR = 'REAGIR',
  ETRE_SENSIBILISE = 'ETRE_SENSIBILISE',
  SE_FORMER = 'SE_FORMER',
  SECURISER = 'SECURISER',
  TOUS = 'TOUS',
}

export enum DroitAcces {
  ACCES_LIBRE = 'ACCES_LIBRE',
  ENTITES_PUBLIQUES = 'ENTITES_PUBLIQUES',
  REGULES_NIS2 = 'REGULES_NIS2',
}

export enum Typologie {
  SERVICE = 'service',
  OUTIL = 'outil',
  CONTENU = 'contenu',
}

export enum Source {
  ANSSI_TOUTES = 'ANSSI_TOUTES',
  ANSSI = 'ANSSI',
  CERTFR = 'CERT-FR',
  INNOVATION_ANSSI = 'Innovation ANSSI',
  PARTENAIRES = 'Partenaires',
}
