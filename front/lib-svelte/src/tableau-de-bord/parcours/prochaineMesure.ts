import type { Mesure, Module } from '@parcours-securisation/mesures/mesure';

const mesureÀPrendreEnCompte = (m: Mesure): boolean => !m.estPriseEnCompte;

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
  const [positionModule, positionMesure] = modules.reduce(
    (acc, module, index) => {
      const positionDernièrePriseEnCompte = module.mesures.findIndex((m) => m.id === idDerniereMesurePriseEnCompte);
      if (positionDernièrePriseEnCompte > -1) {
        return [index, positionDernièrePriseEnCompte] satisfies [number, number];
      }
      return acc;
    },
    [0, 0] satisfies [number, number]
  );
  const moduleEnCours = modules[positionModule];
  const mesuresPrécédentes = moduleEnCours.mesures.slice(0, positionMesure);
  const mesuresSuivantes = moduleEnCours.mesures.slice(positionMesure);

  const prochaineMesureDuModule =
    mesuresSuivantes.find(mesureÀPrendreEnCompte) ?? mesuresPrécédentes.find(mesureÀPrendreEnCompte);
  if (prochaineMesureDuModule) {
    return prochaineMesureDuModule;
  }
  return modules.flatMap((m) => m.mesures).find(mesureÀPrendreEnCompte);
};
