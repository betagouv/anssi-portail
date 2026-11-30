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
  describe("lorsque l'utilisateur a déjà pris en compte de mesure", () => {
    const modulePremièreMesurePriseEnCompte = new ConstructeurDeModule()
      .avecLId(1)
      .avecLesMesure([
        new ConstructeurDeMesure().avecIdModule(1).avecLId('ID11').avecPriseEnCompte(true).construis(),
        new ConstructeurDeMesure().avecIdModule(1).avecLId('ID12').construis(),
      ])
      .construis();
    const moduleDernièreMesurePriseEnCompte = new ConstructeurDeModule()
      .avecLId(2)
      .avecLesMesure([
        new ConstructeurDeMesure().avecIdModule(2).avecLId('ID21').construis(),
        new ConstructeurDeMesure().avecIdModule(2).avecLId('ID22').avecPriseEnCompte(true).construis(),
      ])
      .construis();
    const moduleTerminé = new ConstructeurDeModule()
      .avecLId(3)
      .avecLesMesure([
        new ConstructeurDeMesure().avecIdModule(3).avecLId('ID31').avecPriseEnCompte(true).construis(),
        new ConstructeurDeMesure().avecIdModule(3).avecLId('ID32').avecPriseEnCompte(true).construis(),
      ])
      .construis();
    const modulePasCommencé = new ConstructeurDeModule()
      .avecLId(4)
      .avecLesMesure([
        new ConstructeurDeMesure().avecIdModule(4).avecLId('ID41').construis(),
        new ConstructeurDeMesure().avecIdModule(4).avecLId('ID42').construis(),
      ])
      .construis();

    const moduleQuasiTerminé = new ConstructeurDeModule()
      .avecLId(5)
      .avecLesMesure([
        new ConstructeurDeMesure().avecIdModule(5).avecLId('ID51').avecPriseEnCompte(true).construis(),
        new ConstructeurDeMesure().avecIdModule(5).avecLId('ID52').avecPriseEnCompte(true).construis(),
        new ConstructeurDeMesure().avecIdModule(5).avecLId('ID53').construis(),
      ])
      .construis();

    const listeDesModules = [
      modulePremièreMesurePriseEnCompte,
      moduleDernièreMesurePriseEnCompte,
      moduleTerminé,
      modulePasCommencé,
      moduleQuasiTerminé,
    ];

    it('retourne la première mesure non prise en compte qui suit la dernière prise en compte', () => {
      const mesure = obtientLaProchaineMesure(listeDesModules, 'ID11');

      expect(mesure?.id).toBe('ID12');
    });

    it('retourne la première mesure non prise en compte au sein du même module', () => {
      const mesure = obtientLaProchaineMesure(listeDesModules, 'ID22');

      expect(mesure?.id).toBe('ID21');
    });

    it('retourne la première mesure non prise en compte au sein du même module', () => {
      const mesure = obtientLaProchaineMesure(listeDesModules, 'ID22');

      expect(mesure?.id).toBe('ID21');
    });

    it('retourne la première mesure non prise en compte si toutes les mesures du module courant sont prises en compte', () => {
      const mesure = obtientLaProchaineMesure(listeDesModules, 'ID31');

      expect(mesure?.id).toBe('ID12');
    });
  });
});
