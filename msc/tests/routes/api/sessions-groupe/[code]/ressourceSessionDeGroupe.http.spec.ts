import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { EntrepotSessionDeGroupeMemoire } from '#tests/support/persistance/entrepotSessionDeGroupeMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { EntrepotSessionDeGroupe } from '@metier/mini-tests/maturite-cyber/entrepotSessionDeGroupe.js';
import { SessionDeGroupe } from '@metier/mini-tests/maturite-cyber/sessionDeGroupe.js';

describe('La ressource qui gère une session de groupe', () => {
  let serveur: Server;
  let entrepotSessionDeGroupe: EntrepotSessionDeGroupe;

  beforeEach(() => {
    entrepotSessionDeGroupe = new EntrepotSessionDeGroupeMemoire();
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      entrepotSessionDeGroupe,
    });
  });

  describe('sur requête GET', () => {
    it('répond 200 lorsque la session existe', async () => {
      await entrepotSessionDeGroupe.ajoute(new SessionDeGroupe('ABC2ED'));

      const reponse = await request(serveur).get('/api/sessions-groupe/ABC2ED').send({});

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it("répond 404 lorsque la session n'existe pas", async () => {
      const reponse = await request(serveur).get('/api/sessions-groupe/ABC2ED').send({});

      expect(reponse.status).toBe(HttpStatusCode.NotFound);
    });
  });
});
