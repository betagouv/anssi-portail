import type { DonnéesPssi, NuméroÉtape } from '../etat/etatPssi.types';
import { restaureBrouillon, versionBrouillon, type Brouillon } from './restaureBrouillon';

export const cléBrouillon = 'generateur-pssi';

type Stockage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Le stockage local peut être absent ou refuser l'accès (navigation privée, réglages du navigateur). */
const stockageLocal = (): Stockage | undefined => {
  try {
    return localStorage;
  } catch {
    return undefined;
  }
};

export const litBrouillon = (stockage: Stockage | undefined = stockageLocal()): Brouillon | undefined => {
  try {
    const contenu = stockage?.getItem(cléBrouillon);
    return contenu ? restaureBrouillon(JSON.parse(contenu)) : undefined;
  } catch {
    return undefined;
  }
};

/** Renvoie `false` si le navigateur refuse l'écriture (stockage plein ou indisponible). */
export const enregistreBrouillon = (
  données: DonnéesPssi,
  étape: NuméroÉtape,
  stockage: Stockage | undefined = stockageLocal()
): boolean => {
  try {
    if (!stockage) return false;
    stockage.setItem(cléBrouillon, JSON.stringify({ version: versionBrouillon, étape, données }));
    return true;
  } catch {
    return false;
  }
};

export const effaceBrouillon = (stockage: Stockage | undefined = stockageLocal()): void => {
  try {
    stockage?.removeItem(cléBrouillon);
  } catch {
    // Rien à effacer si le stockage est inaccessible.
  }
};
