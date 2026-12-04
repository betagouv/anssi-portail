import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { financementCyberPME } from '#tests/support/objetsPretsALEmploi';
import { EntrepotFinancementMemoire } from '#tests/support/persistance/entrepotFinancementMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

describe('La ressource Financement', () => {
  let serveur: Server;
  let entrepotFinancement: EntrepotFinancementMemoire;

  beforeEach(() => {
    entrepotFinancement = new EntrepotFinancementMemoire();
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      entrepotFinancement,
    });
  });

  describe('sur un GET', () => {
    it('renvoie un 200', async () => {
      await entrepotFinancement.ajoute(financementCyberPME);

      const { status } = await request(serveur).get('/api/financements/1');

      expect(status).toBe(HttpStatusCode.Ok);
    });

    it("renvoie le détail d'un financement", async () => {
      await entrepotFinancement.ajoute(financementCyberPME);

      const reponse = await request(serveur).get('/api/financements/1');

      expect(reponse.body).toEqual({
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

    it("renvoie un 404 si l'id n'existe pas", async () => {
      const { status } = await request(serveur).get('/api/financements/1');

      expect(status).toBe(HttpStatusCode.NotFound);
    });
  });
});
