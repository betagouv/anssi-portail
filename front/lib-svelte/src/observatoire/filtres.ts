import type { FiltresObservatoire, TypeOrganisation } from '@passerelles/observatoire';

export type ÉchelleGéographique = 'national' | 'regional' | 'departemental';

type Région = { codeIso: string; nom: string };

export type Département = { code: string; nom: string; codeRegion: string };

type Secteur = { code: string; libelle: string };

export type Référentiels = { régions: Région[]; départements: Département[]; secteurs: Secteur[] };

export const typesOrganisation: { valeur: TypeOrganisation; libellé: string }[] = [
  { valeur: 'TPE', libellé: 'TPE' },
  { valeur: 'PME', libellé: 'PME' },
  { valeur: 'ETI', libellé: 'ETI' },
  { valeur: 'GE', libellé: 'Grand groupe' },
  { valeur: 'collectivite', libellé: 'Collectivité' },
  { valeur: 'association', libellé: 'Association' },
];

export const aucunFiltre = (): FiltresObservatoire => ({ typesOrganisation: [] });

export const nombreDeFiltresTerritoire = ({ region, departement }: FiltresObservatoire) =>
  region || departement ? 1 : 0;

export const nombreDeFiltresActivité = ({ secteurActivite }: FiltresObservatoire) => (secteurActivite ? 1 : 0);

export const nombreDeFiltres = (filtres: FiltresObservatoire) =>
  nombreDeFiltresTerritoire(filtres) + nombreDeFiltresActivité(filtres) + filtres.typesOrganisation.length;

// Codes des régions que DSFR Chart sait afficher avec <map-chart-reg> : ISO 3166-2 sans le préfixe « FR- ».
const RÉGIONS_DE_LA_CARTE = [
  'ARA',
  'BFC',
  'BRE',
  'CVL',
  '20R',
  'GES',
  'HDF',
  'IDF',
  'NOR',
  'NAQ',
  'OCC',
  'PDL',
  'PAC',
  '971',
  '972',
  '973',
  '974',
  '976',
];

const sansPréfixe = (codeIso: string) => codeIso.replace(/^FR-/, '');

export const régionDeLaCarte = (
  { region, departement }: FiltresObservatoire,
  départements: Département[]
): string | undefined => {
  const codeIso = departement ? départements.find(({ code }) => code === departement)?.codeRegion : region;
  if (!codeIso) return undefined;
  const code = sansPréfixe(codeIso);
  return RÉGIONS_DE_LA_CARTE.includes(code) ? code : undefined;
};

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
