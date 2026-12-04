import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { guideDevsecops, guideZeroTrust } from '#tests/support/objetsPretsALEmploi';
import { EntrepotGuideMemoire } from '#tests/support/persistance/entrepotGuideMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { Guide } from '@metier/guide.js';

describe('La ressource des guides de mêmes collections', () => {
  describe("sur demande d'un GET", () => {
    let entrepotGuide: EntrepotGuideMemoire;
    let serveur: Server;
    beforeEach(async () => {
      entrepotGuide = new EntrepotGuideMemoire();
      await entrepotGuide.ajoute(guideZeroTrust());
      await entrepotGuide.ajoute(guideDevsecops());
      await entrepotGuide.ajoute(
        new Guide({
          id: 'guide-sans-collection',
          nom: 'Guide sans collection',
          description: '',
          langue: 'FR',
          collections: [],
          listeDocuments: [],
          dateMiseAJour: Temporal.Now.instant(),
          thematique: '',
          besoins: [],
        })
      );
      serveur = creeServeur({ ...configurationDeTestDuServeur, entrepotGuide });
    });
    it('répond 200', async () => {
      const reponse = await request(serveur).get('/api/guides/zero-trust/memes-collections');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it("répond 404 si le guide n'existe pas", async () => {
      const reponse = await request(serveur).get('/api/guides/slug-de-guide-inconnu/memes-collections');

      expect(reponse.status).toBe(HttpStatusCode.NotFound);
    });

    it('renvoie une liste de guides dont les collections correspondent à au moins une collection du guide ciblé', async () => {
      const reponse = await request(serveur).get('/api/guides/zero-trust/memes-collections');

      expect(reponse.body).toHaveLength(1);
      expect(reponse.body[0].id).toBe('devsecops');
    });

    it("renvoie une liste vide si le guide ciblé n'a pas de collection", async () => {
      const reponse = await request(serveur).get('/api/guides/guide-sans-collection/memes-collections');

      expect(reponse.body).toHaveLength(0);
    });
  });
});
