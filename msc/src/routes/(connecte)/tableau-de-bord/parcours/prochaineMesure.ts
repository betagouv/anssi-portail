import type { Mesure, Module } from '$lib/parcours-securisation/mesures/mesure';

const mesureÀPrendreEnCompte = (m: Mesure): boolean => !m.estPriseEnCompte;

export const obtientLaProchaineMesure = (
  modules: Pick<Module, 'mesures'>[],
  idDerniereMesurePriseEnCompte: Mesure['id'] | undefined
): Mesure | undefined => {
  const toutesLesMesures = modules.flatMap((m) => m.mesures);

  const moduleEnCours = modules.find((m) => m.mesures.some((mesure) => mesure.id === idDerniereMesurePriseEnCompte));
  if (!moduleEnCours) {
    return toutesLesMesures.find(mesureÀPrendreEnCompte);
  }

  const position = moduleEnCours.mesures.findIndex((m) => m.id === idDerniereMesurePriseEnCompte);
  const mesuresDuModuleRéordonnées = [
    ...moduleEnCours.mesures.slice(position),
    ...moduleEnCours.mesures.slice(0, position),
  ];

  return mesuresDuModuleRéordonnées.find(mesureÀPrendreEnCompte) ?? toutesLesMesures.find(mesureÀPrendreEnCompte);
};
