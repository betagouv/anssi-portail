import { chargeModule } from '#server/application/parcours/chargeParcours';
import { mesureDeTest } from '#tests/support/constructeurs/constructeurDeMesure';
import { ConstructeurDeModule } from '#tests/support/constructeurs/constructeurDeModule';
import { utilisateurDeTest } from '#tests/support/constructeurs/constructeurDUtilisateur';
import { fabriqueModuleCyberdépart, jeanneDupont, mesureAuthentA2Etapes } from '#tests/support/objetsPretsALEmploi';
import { EntrepôtModuleMémoire } from '#tests/support/persistance/entrepotModuleMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

import { Module } from '@metier/module.js';

describe('La lecture d’un module', () => {
  let entrepôtModule: EntrepôtModuleMémoire;
  let module: Module;

  beforeEach(async () => {
    entrepôtModule = new EntrepôtModuleMémoire();
    module = fabriqueModuleCyberdépart();
    await entrepôtModule.ajoute(module);
  });

  it('renvoie la liste des mesures', async () => {
    module.mesures.push(mesureAuthentA2Etapes());

    const résultat = await chargeModule(entrepôtModule, 1, jeanneDupont);

    expect(résultat?.mesures).toHaveLength(1);
    expect(résultat?.mesures[0].id).toBe('AUTH.5');
  });

  it('trie les mesures par ordre', async () => {
    module.mesures.push(mesureDeTest().avecLId('MES1').avecLOrdre(30).construis());
    module.mesures.push(mesureDeTest().avecLId('MES2').avecLOrdre(10).construis());

    const résultat = await chargeModule(entrepôtModule, 1, jeanneDupont);

    expect(résultat?.mesures[0].id).toBe('MES2');
    expect(résultat?.mesures[1].id).toBe('MES1');
  });

  it('indique si les mesures ont été prises en compte', async () => {
    const mesureAuth5 = mesureAuthentA2Etapes();
    module.mesures.push(mesureAuth5);
    module.mesures.push(mesureDeTest().avecLId('MES1').avecLOrdre(15).construis());

    const unUtilisateurAvecUnePriseEnCompte = utilisateurDeTest().avecUneMesurePriseEnCompte(mesureAuth5).construis();

    const résultat = await chargeModule(entrepôtModule, 1, unUtilisateurAvecUnePriseEnCompte);

    expect(résultat?.mesures[0].estPriseEnCompte).toBe(true);
    expect(résultat?.mesures[1].estPriseEnCompte).toBe(false);
  });

  it('ne renvoie que les mesures du module demandé', async () => {
    const autreModule = new ConstructeurDeModule().avecLId(4).avecLeNom('Perte de maîtrise de son entité').construis();
    autreModule.mesures.push(mesureDeTest().construis());
    await entrepôtModule.ajoute(autreModule);

    const résultat = await chargeModule(entrepôtModule, 1, jeanneDupont);

    expect(résultat?.mesures).toHaveLength(0);
  });

  it('ignore un module inconnu', async () => {
    const résultat = await chargeModule(entrepôtModule, 199, jeanneDupont);

    expect(résultat).toBeUndefined();
  });

  it('fournis la cible de déblocage du bagde cyberdépart', async () => {
    for (let i = 0; i < 5; i++) {
      module.mesures.push(mesureDeTest().construis());
    }

    const résultat = await chargeModule(entrepôtModule, 1, jeanneDupont);

    expect(résultat?.cibleBadge).toBe(2);
  });

  it('renvoie le nom du module', async () => {
    await entrepôtModule.ajoute(
      new ConstructeurDeModule().avecLId(2).avecLeNom('Module 2').avecLaDescription('Description 2').construis()
    );

    const résultat = await chargeModule(entrepôtModule, 2, jeanneDupont);

    expect(résultat?.nom).toBe('Module 2');
    expect(résultat?.description).toBe('Description 2');
  });
});
