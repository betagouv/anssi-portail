import { type RégulationEntité } from './RegulationEntite.valeurs.js';

export type TypeEntité = 'EntiteImportante' | 'EntiteEssentielle' | 'AutreEtatMembreUE' | 'EnregistrementUniquement';

export type ResultatEligibilite = {
  regulation: RégulationEntité;
  typeEntite: TypeEntité;
  pointsAttention: {
    precisions: PointsAttentionPrecis[];
  };
};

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
