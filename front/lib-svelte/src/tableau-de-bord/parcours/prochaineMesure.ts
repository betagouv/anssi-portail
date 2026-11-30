import type { Mesure, Module } from '@parcours-securisation/mesures/mesure';

export const obtientLaProchaineMesure = (
  modules: Module[],
  _idDerniereMesurePriseEnCompte: Mesure['id'] | undefined
): Mesure | undefined => {
  if (!modules.length) {
    return;
  }
  return modules.at(0)?.mesures.at(0);
};
