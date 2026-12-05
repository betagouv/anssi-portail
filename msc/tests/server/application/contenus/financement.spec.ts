import { contenus } from '#server/application/contenus/contenus';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { financementCyberPME } from '#tests/support/objetsPretsALEmploi';
import { EntrepotFinancementMemoire } from '#tests/support/persistance/entrepotFinancementMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

describe('Le détail d’un financement', () => {
  let service: ReturnType<typeof contenus>;
  let entrepotFinancement: EntrepotFinancementMemoire;

  beforeEach(() => {
    entrepotFinancement = new EntrepotFinancementMemoire();
    service = contenus({
      ...configurationDeTestDuServeur,
      entrepotFinancement,
    });
  });

  it("renvoie le détail d'un financement", async () => {
    await entrepotFinancement.ajoute(financementCyberPME);

    const page = await service.financement('1');

    expect(page?.financementInitial).toEqual({
      id: 1,
      nom: 'Cyber PME',
      financeur: 'BPI France',
      typesDeFinancement: ['Formation'],
      entitésÉligibles: ['PME', 'ETI'],
      périmètresGéographiques: ['France'],
      régions: ['FRANCE'],
      objectifs: 'objectif 1',
      opérationsÉligibles: 'opération 2',
      bénéficiaires: 'Tout le monde',
      montant: 'Mille milliards',
      condition: 'Avoir 10 doigts',
      sources: ['Le Gorafi'],
      contact: 'aide.entreprise@mail.fr',
    });
  });

  it('ignore un financement inconnu', async () => {
    const page = await service.financement('1');

    expect(page).toBeUndefined();
  });
});
