import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { creeServeur } from '@api/msc/index.js';

import { configurationDeTestDuServeur } from '../../fauxObjets.js';

describe("L'ancienne ressource qui gère un résultat de test", () => {
  let serveur: Express;

  beforeEach(() => {
    serveur = creeServeur({ ...configurationDeTestDuServeur });
  });

  describe('sur requête PUT', () => {
    it('redirige de façon permanente vers la ressource des résultats de mini-tests, en conservant la méthode', async () => {
      const reponse = await request(serveur).put('/api/resultats-test/r1').send();

      expect(reponse.status).toBe(HttpStatusCode.PermanentRedirect);
      expect(reponse.headers.location).toBe('/api/mini-tests/test-maturit%C3%A9/resultats/r1');
    });

    it("redirige même sans authentification, c'est la cible qui contrôle l'accès", async () => {
      const reponse = await request(serveur).put('/api/resultats-test/r1').set('Cookie', []).send();

      expect(reponse.status).toBe(HttpStatusCode.PermanentRedirect);
    });
  });
});
