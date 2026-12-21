import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { creeServeur } from '@api/msc/index.js';

import { AgentConnectInfo, enObjet } from '../cookie.js';
import { configurationDeTestDuServeur, fauxAdaptateurOIDC } from '../fauxObjets.js';

describe('La ressource connexion OIDC', () => {
  describe('quand on requete GET sur /oidc/connexion', () => {
    let serveur: Express;
    beforeEach(() => {
      const adaptateurOIDC = fauxAdaptateurOIDC;
      adaptateurOIDC.genereDemandeAutorisation = async () => ({
        url: 'une-adresse-proconnect',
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
      expect(reponse.headers.location).toBe('une-adresse-proconnect');
    });

    it('conserve la destination interne dans le cookie OIDC', async () => {
      const urlRedirection = '/modules/1?pageSource=%2Fcatalogue';
      const reponse = await request(serveur).get('/oidc/connexion').query({ urlRedirection });
      expect(enObjet(reponse.headers['set-cookie'][0]).AgentConnectInfo).toMatchObject({ urlRedirection });
    });

    it('préserve le cookie OIDC si la destination dépasse sa capacité', async () => {
      const urlRedirection = '/favoris?filtre=' + 'é'.repeat(1000);
      const reponse = await request(serveur).get('/oidc/connexion').query({ urlRedirection });
      expect(enObjet(reponse.headers['set-cookie'][0]).AgentConnectInfo).toEqual({
        state: 'un faux state',
        nonce: 'un faux nonce',
      });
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
