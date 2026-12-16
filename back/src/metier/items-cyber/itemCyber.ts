export type ItemCyber = {
  id: string;
  type: 'ItemCyber';
  nom: string;
  typologie: 'service' | 'outil' | 'contenu';
  besoins: ('ETRE_SENSIBILISE' | 'SE_FORMER' | 'SECURISER' | 'REAGIR')[];
  titreHtml: string;
  description: string;
  illustration: string;
  sources?: string[];
  tagsSpecifiques?: string[];
  droitsAcces: ('ACCES_LIBRE' | 'ENTITES_PUBLIQUES' | 'REGULES_NIS2')[];
  modifiéLe: string;
  lienInterne?: string;
  lienExterne?: string;
  metaDescription?: string;
  contenuHtml?: string;
  cibleHtml?: string;
  liens?: {
    catégorie: 'accompagnement' | 'commencer';
    titre: string;
    lien: string;
    illustration: string;
    video?: boolean;
  }[];
};
