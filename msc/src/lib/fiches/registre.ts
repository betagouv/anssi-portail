import donnees from '../../../fiches.json';

export type Fiche = {
  nom: string;
  description: string;
  titreHtml: string;
  descriptionSeo?: string;
  illustration: string;
  typologie: string;
  droitsAcces: string[];
  sources: string[];
  lien?: string;
  avecFicheDetaillee?: boolean;
  modifieLe?: string;
  cartes?: { titre: string; lien: string; illustration: string; video?: boolean }[];
};

export const fiches: Record<string, Fiche> = donnees;

export const itemsCyber = Object.entries(fiches).map(([id, fiche]) => ({
  type: 'ItemCyber' as const,
  id,
  nom: fiche.nom,
  typologie: fiche.typologie,
  illustration: fiche.illustration,
  description: fiche.description,
  lienInterne: fiche.avecFicheDetaillee ? id : undefined,
  lienExterne: fiche.lien ?? '',
  sources: fiche.sources,
  droitsAcces: fiche.droitsAcces,
}));
