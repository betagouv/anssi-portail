import type { FiltresObservatoire, TypeOrganisation } from '$lib/passerelles/observatoire';

export type ÉchelleGéographique = 'national' | 'regional' | 'departemental';

type Région = { codeIso: string; nom: string };

export type Département = { code: string; nom: string; codeRegion: string };

type Secteur = { code: string; libelle: string };

export type Référentiels = {
  régions: readonly Région[];
  départements: readonly Département[];
  secteurs: readonly Secteur[];
};

export const typesOrganisation: { valeur: TypeOrganisation; libellé: string }[] = [
  { valeur: 'TPE', libellé: 'TPE' },
  { valeur: 'PME', libellé: 'PME' },
  { valeur: 'ETI', libellé: 'ETI' },
  { valeur: 'GE', libellé: 'Grand groupe' },
  { valeur: 'collectivite', libellé: 'Collectivité' },
  { valeur: 'etat', libellé: 'État' },
  { valeur: 'association', libellé: 'Association' },
];

export const aucunFiltre = (): FiltresObservatoire => ({ typesOrganisation: [] });

export const nombreDeFiltresTerritoire = ({ region, departement }: FiltresObservatoire) =>
  region || departement ? 1 : 0;

export const nombreDeFiltresActivité = ({ secteurActivite }: FiltresObservatoire) => (secteurActivite ? 1 : 0);

export const nombreDeFiltres = (filtres: FiltresObservatoire) =>
  nombreDeFiltresTerritoire(filtres) + nombreDeFiltresActivité(filtres) + filtres.typesOrganisation.length;

export const libelléDépartement = ({ code, nom }: Département) => `${nom} (${code})`;

export const résuméDesTypes = (types: TypeOrganisation[]) => {
  if (types.length === 0) return 'Aucune sélection = tous les types.';
  const pluriel = types.length > 1 ? 's' : '';
  return `${types.length} type${pluriel} sélectionné${pluriel} sur ${typesOrganisation.length}.`;
};

export const résuméDesFiltres = (filtres: FiltresObservatoire, { régions, départements, secteurs }: Référentiels) => {
  const département = départements.find(({ code }) => code === filtres.departement);
  const région = régions.find(({ codeIso }) => codeIso === filtres.region);
  const territoire = département ? libelléDépartement(département) : (région?.nom ?? 'France entière');
  const secteur = secteurs.find(({ code }) => code === filtres.secteurActivite)?.libelle ?? 'tous secteurs';
  const types =
    filtres.typesOrganisation.length > 0
      ? typesOrganisation
          .filter(({ valeur }) => filtres.typesOrganisation.includes(valeur))
          .map(({ libellé }) => libellé)
          .join(', ')
      : 'tous types d’organisation';
  return [territoire, secteur, types].join(' · ');
};
