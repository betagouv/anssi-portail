import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { AgentConnectInfo, enObjet } from '#tests/support/cookie';
import { configurationDeTestDuServeur, fauxAdaptateurOIDC } from '#tests/support/fauxObjets';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

describe('La ressource connexion OIDC', () => {
  describe('quand on requete GET sur /oidc/connexion', () => {
    let serveur: Server;
    beforeEach(() => {
      const adaptateurOIDC = fauxAdaptateurOIDC;
      adaptateurOIDC.genereDemandeAutorisation = async () => ({
        url: 'https://proconnect.example/authorize',
        state: 'un faux state',
        nonce: 'un faux nonce',
      });
      serveur = creeServeur({
        ...configurationDeTestDuServeur,
        adaptateurOIDC,
      });
    });

    it("redirige vers l'adresse proconnect", async () => {
      const reponse = await request(serveur).get('/oidc/connexion');

      expect(reponse.status).toBe(HttpStatusCode.Found);
      expect(reponse.headers.location).toBe('https://proconnect.example/authorize');
    });

    it('ecrit un cookie avec le state et le nonce', async () => {
      const reponse = await request(serveur).get('/oidc/connexion');

      const cookieHeader = reponse.headers['set-cookie'];
      expect(cookieHeader).toBeDefined();
      const cookie = enObjet(cookieHeader[0]);

      const { state, nonce } = cookie.AgentConnectInfo as AgentConnectInfo;
      expect(state).toBe('un faux state');
      expect(nonce).toBe('un faux nonce');
    });
  });
});
