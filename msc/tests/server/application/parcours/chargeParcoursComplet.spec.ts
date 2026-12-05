import { chargeParcoursComplet } from '#server/application/parcours/chargeParcours';
import { mesureDeTest } from '#tests/support/constructeurs/constructeurDeMesure';
import { ConstructeurDeModule } from '#tests/support/constructeurs/constructeurDeModule';
import { fauxAdaptateurHachage, fauxAdaptateurRechercheEntreprise } from '#tests/support/fauxObjets';
import { fabriqueModuleCyberdépart, jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepôtModuleMémoire } from '#tests/support/persistance/entrepotModuleMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

import { Module } from '@metier/module.js';
import { Utilisateur } from '@metier/utilisateur.js';

describe('La lecture du parcours complet', () => {
  let entrepôtModule: EntrepôtModuleMémoire;
  let jeannetteDupont: Utilisateur;

  beforeEach(async () => {
    entrepôtModule = new EntrepôtModuleMémoire();
    jeannetteDupont = new Utilisateur(
      {
        ...jeanneDupont,
      },
      fauxAdaptateurRechercheEntreprise,
      fauxAdaptateurHachage
    );
  });

  it('retourne les modules du parcours complet', async () => {
    await entrepôtModule.ajoute(new ConstructeurDeModule().avecLId(1).avecLeNom('Cyberdépart').construis());
    await entrepôtModule.ajoute(
      new ConstructeurDeModule().avecLId(2).avecLeNom('Aggravation des conséquences').construis()
    );

    const modules = await chargeParcoursComplet(entrepôtModule, jeannetteDupont);

    expect(modules).toHaveLength(2);
    expect(modules?.[0].nom).toBe('Cyberdépart');
    expect(modules?.[0].id).toBe(1);
    expect(modules?.[1].nom).toBe('Aggravation des conséquences');
    expect(modules?.[1].id).toBe(2);
  });

  it('retourne le nombre de mesures de chaque module', async () => {
    const module = new ConstructeurDeModule().construis();
    module.mesures = [mesureDeTest().construis(), mesureDeTest().construis()];
    await entrepôtModule.ajoute(module);

    const modules = await chargeParcoursComplet(entrepôtModule, jeannetteDupont);

    expect(modules?.[0].nombreMesuresTotal).toBe(2);
  });

  it('retourne la cible de déblocage du badge Cyberdépart', async () => {
    const module = fabriqueModuleCyberdépart();
    module.mesures = [
      mesureDeTest().construis(),
      mesureDeTest().construis(),
      mesureDeTest().construis(),
      mesureDeTest().construis(),
      mesureDeTest().construis(),
    ];
    await entrepôtModule.ajoute(module);

    const modules = await chargeParcoursComplet(entrepôtModule, jeannetteDupont);

    expect(modules?.[0].cibleBadge).toBe(2);
  });

  it("retourne le nombre de mesures prises en compte par l'utilisateur pour chaque module", async () => {
    await entrepôtModule.ajoute(new ConstructeurDeModule().avecLId(1).construis());
    await entrepôtModule.ajoute(new ConstructeurDeModule().avecLId(2).construis());
    jeannetteDupont.nombreDeMesuresPrisesEnCompte = (module: Module) => (module.id === 1 ? 98 : 20);

    const modules = await chargeParcoursComplet(entrepôtModule, jeannetteDupont);

    expect(modules?.[0].nombreMesuresPrisesEnCompte).toBe(98);
    expect(modules?.[1].nombreMesuresPrisesEnCompte).toBe(20);
  });

  it('renvoie les modules du parcours triés par id', async () => {
    await entrepôtModule.ajoute(new ConstructeurDeModule().avecLId(5).construis());
    await entrepôtModule.ajoute(new ConstructeurDeModule().avecLId(3).construis());
    await entrepôtModule.ajoute(new ConstructeurDeModule().avecLId(1).construis());

    const modules = await chargeParcoursComplet(entrepôtModule, jeannetteDupont);

    expect(modules?.[0].id).toBe(1);
    expect(modules?.[1].id).toBe(3);
    expect(modules?.[2].id).toBe(5);
  });

  it('renvoie la prise en compte des mesures', async () => {
    const mesure = mesureDeTest().avecLId('MESURE').construis();
    jeannetteDupont.mesuresPrisesEnCompte = [mesureDeTest().avecLId('MESURE').construis()];
    const module = new ConstructeurDeModule().construis();
    module.mesures = [mesure];
    await entrepôtModule.ajoute(module);

    const modules = await chargeParcoursComplet(entrepôtModule, jeannetteDupont);

    expect(modules?.[0].mesures[0].estPriseEnCompte).toBe(true);
  });
});
