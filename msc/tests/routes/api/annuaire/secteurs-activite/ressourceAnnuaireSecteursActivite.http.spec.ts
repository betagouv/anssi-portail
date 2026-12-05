import type { Server } from 'node:http';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { creeServeur } from '@http/serveur.js';

describe("La ressource Annuaire Secteurs d'activité", () => {
  let serveur: Server;

  beforeEach(() => {
    serveur = creeServeur(configurationDeTestDuServeur);
  });

  describe('sur demande GET', () => {
    it('répond 200', async () => {
      const reponse = await request(serveur).get('/api/annuaire/secteurs-activite');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie les secteurs du référentiel', async () => {
      const reponse = await request(serveur).get('/api/annuaire/secteurs-activite');

      expect(reponse.body[0].libelle).toBe('Agriculture, sylviculture et pêche');
      expect(reponse.body[0].code).toBe('A');
    });
  });
});
