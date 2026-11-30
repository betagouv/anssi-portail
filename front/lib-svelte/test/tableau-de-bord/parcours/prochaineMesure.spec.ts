import { describe, expect, it } from 'vitest';

import { obtientLaProchaineMesure } from '@tableau-de-bord/parcours/prochaineMesure';

import { ConstructeurDeMesure, ConstructeurDeModule } from './modules.fixtures';

describe("L'algorithme qui determine la prochaine mesure d'un utilisateur", () => {
  it('ne retourne rien si la liste des modules est vide', () => {
    const mesure = obtientLaProchaineMesure([], undefined);

    expect(mesure).not.toBeDefined();
  });

  describe("lorsque l'utilisateur n'a jamais pris en compte de mesure", () => {
    it('retourne la première mesure du premier module', () => {
      const mesure11 = new ConstructeurDeMesure().avecIdModule(1).avecLId('ID11').construis();
      const mesure12 = new ConstructeurDeMesure().avecIdModule(1).avecLId('ID12').construis();
      const mesure21 = new ConstructeurDeMesure().avecIdModule(2).avecLId('ID21').construis();
      const mesure22 = new ConstructeurDeMesure().avecIdModule(2).avecLId('ID22').construis();
      const moduleUn = new ConstructeurDeModule().avecLId(1).avecLesMesure([mesure11, mesure12]).construis();
      const moduleDeux = new ConstructeurDeModule().avecLId(2).avecLesMesure([mesure21, mesure22]).construis();

      const mesure = obtientLaProchaineMesure([moduleUn, moduleDeux], undefined);

      expect(mesure?.id).toBe('ID11');
    });
  });
});
