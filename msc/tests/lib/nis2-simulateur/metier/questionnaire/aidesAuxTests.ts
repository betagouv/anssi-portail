import { readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { fournisseurChemin } from '@infra/fournisseurChemin.js';
import { PointsAttentionPrecis, ResultatEligibilite } from '$lib/nis2-simulateur/metier/Regulation.definitions.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const leCSV = (nom: string) => {
  const chemin = __dirname + '/csv/' + nom;
  return readFileSync(chemin).toString('utf-8');
};

export const leCSVDeProd = () => {
  const chemin = fournisseurChemin.back.csvNis2Simulateur();
  return readFileSync(chemin).toString('utf-8');
};

export function reguleEE(precisions: PointsAttentionPrecis[] = []): ResultatEligibilite {
  return {
    regulation: 'Regule',
    typeEntite: 'EntiteEssentielle',
    pointsAttention: { precisions },
  };
}

export function reguleEI(precisions: PointsAttentionPrecis[] = []): ResultatEligibilite {
  return {
    regulation: 'Regule',
    typeEntite: 'EntiteImportante',
    pointsAttention: { precisions },
  };
}

export function reguleSansPrecision(): ResultatEligibilite {
  return {
    regulation: 'Regule',
    typeEntite: 'AutreEtatMembreUE',
    pointsAttention: { precisions: [] },
  };
}

export function reguleEnregistrementSeul(): ResultatEligibilite {
  return {
    regulation: 'Regule',
    typeEntite: 'EnregistrementUniquement',
    pointsAttention: { precisions: [] },
  };
}

export function nonRegulee(): ResultatEligibilite {
  return {
    regulation: 'NonRegule',
    typeEntite: 'EnregistrementUniquement', // Peu importe le type
    pointsAttention: { precisions: [] },
  };
}
