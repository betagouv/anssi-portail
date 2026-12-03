import { type RégulationEntité } from './RegulationEntite.valeurs.js';

export type TypeEntité = 'EntiteImportante' | 'EntiteEssentielle' | 'AutreEtatMembreUE' | 'EnregistrementUniquement';

export type ResultatEligibilite = {
  regulation: RégulationEntité;
  typeEntite: TypeEntité;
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
