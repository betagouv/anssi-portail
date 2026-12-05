import type { CodeDepartement } from './referentielDepartements.js';
import type { CodeRégion } from './referentielRegions.js';
import type { CodeSecteur } from './referentielSecteurs.js';

type DonneeObservatoire<T> = T & {
  source: string;
  date: Date | null;
};

const TAILLES_ORGANISATION = ['TPE', 'PME', 'ETI', 'GE'] as const;

type TailleOrganisation = (typeof TAILLES_ORGANISATION)[number];

export const TYPES_ORGANISATION = [...TAILLES_ORGANISATION, 'collectivite', 'etat', 'association'] as const;

export type TypeOrganisation = (typeof TYPES_ORGANISATION)[number];

export const estTailleOrganisation = (type: TypeOrganisation): type is TailleOrganisation =>
  (TAILLES_ORGANISATION as readonly string[]).includes(type);

export type FiltresObservatoire = {
  region?: CodeRégion;
  departement?: CodeDepartement;
  secteurActivite?: CodeSecteur;
  typesOrganisation?: TypeOrganisation[];
};

export const estFiltre = ({ region, departement, secteurActivite, typesOrganisation = [] }: FiltresObservatoire) =>
  !!region || !!departement || !!secteurActivite || typesOrganisation.length > 0;

type SecretStatistique = { secretStatistique: true };

export type Comptage = { total: number; organisations: number };

export type CumulMensuel = { mois: string; cumul: number };

export type TotalMensuel = { mois: string; total: number };

export type TotalParNiveauSecurite = { niveauSecurite: string; total: number };

export type DonneesObservatoireProjets = {
  services: DonneeObservatoire<{
    total: number;
    cumulMensuel: CumulMensuel[];
    parNiveauSecurite: TotalParNiveauSecurite[];
  }>;
  mesuresFaites: DonneeObservatoire<{ parMois: TotalMensuel[] }>;
  homologations: DonneeObservatoire<{ cumulMensuel: CumulMensuel[] }>;
};

export type TotalParNiveauMaturite = { niveau: string; total: number };

export type TotalParDepartement = Comptage & { departement: string };

export type RepartitionParDepartement = ({ code: string; nom: string } & ({ total: number } | SecretStatistique))[];

export const SEUILS_COMPLETION = [50, 80, 100] as const;

export type SeuilCompletion = (typeof SEUILS_COMPLETION)[number];

export type DonneesObservatoireOrganisations = {
  testsMaturite: DonneeObservatoire<
    | {
        total: number;
        parNiveau: TotalParNiveauMaturite[];
      }
    | SecretStatistique
  >;
  testsSensibilisation: DonneeObservatoire<{ total: number; cumulMensuel: CumulMensuel[] } | SecretStatistique>;
  demarchesInitiees: DonneeObservatoire<{ total: number }>;
  diagnosticsCyberdepart: DonneeObservatoire<{ total: number }>;
  cyberdepartsValides: DonneeObservatoire<
    | {
        total: number;
        cumulMensuel: CumulMensuel[];
        parDepartement: RepartitionParDepartement;
      }
    | SecretStatistique
  >;
  completions: DonneeObservatoire<{
    parSeuil: ({ seuil: SeuilCompletion } & (
      | {
          total: number;
          cumulMensuel: CumulMensuel[];
          parDepartement: RepartitionParDepartement;
        }
      | SecretStatistique
    ))[];
  }>;
};
