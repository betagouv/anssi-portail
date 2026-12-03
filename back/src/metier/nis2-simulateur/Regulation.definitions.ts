import { type RégulationEntité } from './RegulationEntite.valeurs.js';

export type TypeEntite = 'EntiteImportante' | 'EntiteEssentielle' | 'AutreEtatMembreUE' | 'EnregistrementUniquement';

export const TypeEntite: Record<TypeEntite, TypeEntite> = {
  EntiteImportante: 'EntiteImportante',
  EntiteEssentielle: 'EntiteEssentielle',
  AutreEtatMembreUE: 'AutreEtatMembreUE',
  EnregistrementUniquement: 'EnregistrementUniquement',
};

export type ResultatEligibilite = {
  regulation: RégulationEntité;
  typeEntite: TypeEntite;
  pointsAttention: {
    resumes: ResumesPointsAttention[];
    precisions: PointsAttentionPrecis[];
  };
};

export const CodesResumesPointsAttention = ['NumeriqueUE', 'EtabliUE', 'RepresentantUE'];
export type ResumesPointsAttention = (typeof CodesResumesPointsAttention)[number];

export const CodesPrecisionsPointsAttention = [
  'OSE',
  'MecanismeExemptionSecuriteNationale',
  'TelecomFranceEtAutresEMdelUE',
  'TelecomAutresEMdelUEUniquement',
  'NumeriqueEtabliEMUEhorsFrance',
  'ResilienceEntiteCritique',
  'DORA',
  'EnregistrementNomsDeDomaine',
  'CriteresDePossibleInclusion',
];
export type PointsAttentionPrecis = (typeof CodesPrecisionsPointsAttention)[number];
