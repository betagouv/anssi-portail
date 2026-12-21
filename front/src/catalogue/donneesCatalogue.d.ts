export type IdItem = string;

export interface Item {
  type: 'ItemCyber' | 'Guide';
  id: IdItem;
  nom: string;
  sources?: string[];
  tagsSpecifiques?: string[];
}

export interface ItemCyber extends Item {
  type: 'ItemCyber';
  typologie: 'service' | 'outil' | 'contenu';
  description: string;
  droitsAcces: ('ACCES_LIBRE' | 'ENTITES_PUBLIQUES' | 'REGULES_NIS2')[];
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

type Besoin = 'ETRE_SENSIBILISE' | 'SECURISER' | 'REAGIR' | 'SE_FORMER';
export type OrdreParBesoin = Record<Besoin, IdItem[]>;

export interface GuideInitial {
  id: string;
  nom: string;
  description: string;
  langue: 'FR' | 'EN';
  collections: string[];
  image: { petite: string; grande: string } | null;
  documents: { libelle: string; url: string }[];
  dateMiseAJour: string;
  thematique: string;
  besoins: Besoin[];
  lienCourt?: string;
}
