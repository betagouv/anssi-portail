import type { Mesure, Module } from '@parcours-securisation/mesures/mesure';

export const obtientLaProchaineMesure = (
  modules: Module[],
  idDerniereMesurePriseEnCompte: Mesure['id'] | undefined
): Mesure | undefined => {
  if (!modules.length) {
    return;
  }
  if (!idDerniereMesurePriseEnCompte) {
    return modules.at(0)?.mesures.at(0);
  }
  const mesures = modules.flatMap((m) => m.mesures);
  const positionDernièrePriseEnCompte = mesures.findIndex((m) => m.id === idDerniereMesurePriseEnCompte);
  return mesures.at(positionDernièrePriseEnCompte + 1);
};
