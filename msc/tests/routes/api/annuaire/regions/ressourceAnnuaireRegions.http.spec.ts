import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

describe('La ressource Annuaire Régions', () => {
  let serveur: Server;

  beforeEach(() => {
    serveur = creeServeur(configurationDeTestDuServeur);
  });

  describe('sur demande GET', () => {
    it('répond 200', async () => {
      const reponse = await request(serveur).get('/api/annuaire/regions');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie les régions du référentiel', async () => {
      const reponse = await request(serveur).get('/api/annuaire/regions');

      expect(reponse.body[0].nom).toBe('Auvergne-Rhône-Alpes');
      expect(reponse.body[0].codeIso).toBe('FR-ARA');
    });
  });
});
