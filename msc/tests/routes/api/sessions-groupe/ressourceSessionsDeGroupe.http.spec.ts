import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur, fauxAdaptateurEnvironnement } from '#tests/support/fauxObjets';
import { EntrepotSessionDeGroupeMemoire } from '#tests/support/persistance/entrepotSessionDeGroupeMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { EntrepotSessionDeGroupe } from '@metier/mini-tests/maturite-cyber/entrepotSessionDeGroupe.js';
import { GenerateurCodeSessionDeGroupe } from '@metier/mini-tests/maturite-cyber/generateurCodeSessionDeGroupe.js';
import { AdaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';

describe('La ressource qui gère les sessions de groupe', () => {
  let serveur: Server;
  const requête = () => request.agent(serveur).set('Host', 'msc.test').set('Origin', 'http://msc.test');
  let entrepotSessionDeGroupe: EntrepotSessionDeGroupe;
  let generateurCodeSessionDeGroupe: GenerateurCodeSessionDeGroupe;
  let adaptateurEnvironnement: AdaptateurEnvironnement;

  beforeEach(() => {
    adaptateurEnvironnement = { ...fauxAdaptateurEnvironnement };
    entrepotSessionDeGroupe = new EntrepotSessionDeGroupeMemoire();
    generateurCodeSessionDeGroupe = { genere: async () => '' };
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      entrepotSessionDeGroupe,
      generateurCodeSessionDeGroupe,
      adaptateurEnvironnement,
    });
  });

  describe('sur requête POST', () => {
    it('répond 201', async () => {
      const reponse = await requête().post('/api/sessions-groupe').send({});

      expect(reponse.status).toBe(HttpStatusCode.Created);
    });

    it('ajoute une session à l’entrepôt', async () => {
      await requête().post('/api/sessions-groupe').send({});

      expect(await entrepotSessionDeGroupe.tous()).toHaveLength(1);
    });

    it('répond avec le code de la session de groupe', async () => {
      generateurCodeSessionDeGroupe.genere = async () => 'AB1XI5';

      const reponse = await requête().post('/api/sessions-groupe').send({});

      expect(reponse.body.code).toBe('AB1XI5');
    });

    it('répond avec le lien de la session de groupe pour les participants', async () => {
      generateurCodeSessionDeGroupe.genere = async () => 'AB1XI5';
      adaptateurEnvironnement.urlBaseMSC = () => 'https://msc.com';

      const reponse = await requête().post('/api/sessions-groupe').send({});

      expect(reponse.body.lienParticipant).toBe('https://msc.com/test-maturite?session-groupe=AB1XI5');
    });
  });
});
