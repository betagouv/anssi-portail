import type { Server } from 'node:http';
import { AgentConnectInfo, encodeSession, enObjet } from '#tests/support/cookie';
import { configurationDeTestDuServeur, fauxAdaptateurOIDC } from '#tests/support/fauxObjets';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { creeServeur } from '@http/serveur.js';

describe('La ressource deconnexion OIDC', () => {
  describe('quand on requete GET sur /oidc/deconnexion', () => {
    let serveur: Server;
    let idTokenRecu: string | undefined;
    beforeEach(() => {
      const adaptateurOIDC = fauxAdaptateurOIDC;
      adaptateurOIDC.genereDemandeDeconnexion = async (idToken?: string) => {
        idTokenRecu = idToken;
        return {
          url: 'https://proconnect.example/logout',
          state: 'un faux state',
        };
      };
      serveur = creeServeur({
        ...configurationDeTestDuServeur,
        adaptateurOIDC,
      });
    });

    it('redirige vers url de deconnexion', async () => {
      const cookie = encodeSession({
        AgentConnectIdToken: 'idToken',
      });

      const reponse = await request(serveur).get('/oidc/deconnexion').set('Cookie', [cookie]);

      expect(reponse.status).toBe(HttpStatusCode.Found);
      expect(reponse.headers.location).toBe('https://proconnect.example/logout');
      expect(idTokenRecu).toBe('idToken');
    });

    it('dépose un cookie avec le state', async () => {
      const cookie = encodeSession({
        AgentConnectIdToken: 'idToken',
      });

      const reponse = await request(serveur).get('/oidc/deconnexion').set('Cookie', [cookie]);
      const headerCookie = reponse.headers['set-cookie'];
      const cookieSession = enObjet(headerCookie[0]);

      expect((cookieSession.AgentConnectInfo as AgentConnectInfo).state).toBe('un faux state');
    });
  });
});
