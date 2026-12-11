import type { Server } from 'node:http';
import { ConfigurationServeur } from '#server/configurationServeur';
import { MockBusEvenement } from '#tests/support/bus/busPourLesTests';
import { utilisateurDeTest } from '#tests/support/constructeurs/constructeurDUtilisateur';
import { decodeSessionDuCookie } from '#tests/support/cookie';
import {
  configurationDeTestDuServeur,
  fauxAdaptateurEnvironnement,
  fauxAdaptateurJWT,
  fauxAdaptateurOIDC,
  fauxFournisseurDeChemin,
  fauxRapporteur,
} from '#tests/support/fauxObjets';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { UtilisateurConnecte } from '@bus/evenements/utilisateurConnecte.js';
import { creeServeur } from '@http/serveur.js';
import { AdaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { AdaptateurJWT } from '@infra/adaptateurJWT.js';
import { AdaptateurOIDC } from '@infra/oidc/adaptateurOIDC.js';

describe('La ressource apres authentification OIDC', () => {
  describe('quand on fait un GET sur /oidc/apres-authentification', () => {
    let serveur: Server;
    const fournisseurChemin = fauxFournisseurDeChemin;
    let adaptateurEnvironnement: AdaptateurEnvironnement;
    let adaptateurOIDC: AdaptateurOIDC;
    let adaptateurJWT: AdaptateurJWT;
    let entrepotUtilisateur: EntrepotUtilisateurMemoire;
    let busEvenements: MockBusEvenement;

    beforeEach(() => {
      adaptateurEnvironnement = { ...fauxAdaptateurEnvironnement };
      adaptateurOIDC = { ...fauxAdaptateurOIDC };
      adaptateurJWT = { ...fauxAdaptateurJWT, genereToken: ({ email }) => `tokenJWT-${email}` };
      entrepotUtilisateur = new EntrepotUtilisateurMemoire();
      busEvenements = new MockBusEvenement(fauxRapporteur);
      const configurationServeur: ConfigurationServeur = {
        ...configurationDeTestDuServeur,
        adaptateurEnvironnement,
        fournisseurChemin,
        adaptateurOIDC,
        adaptateurJWT,
        entrepotUtilisateur,
        busEvenements,
      };
      serveur = creeServeur(configurationServeur);
    });

    const requeteGet = () =>
      request(serveur)
        .get('/oidc/apres-authentification')
        .set('Cookie', [
          'AgentConnectInfo=' + encodeURIComponent('j:' + JSON.stringify({ state: 'test', nonce: 'test' })),
        ]);

    const récupèreUnJetonValide = () => {
      adaptateurOIDC.recupereJeton = async () => {
        return {
          idToken: 'tokenAgentConnect',
          accessToken: 'y',
          sujet: 'sujet',
          connexionAvecMFA: true,
          acr: 'eidas2',
        };
      };
    };

    describe("si l'utilisateur est connu", () => {
      const jeanneDupont = utilisateurDeTest()
        .avecLEmail('jeanne.dupont')
        .avecLeNom('Dupont')
        .avecLePrenom('Jeanne')
        .avecLeSiretEntite('1234')
        .construis();

      beforeEach(async () => {
        await entrepotUtilisateur.ajoute(jeanneDupont);

        récupèreUnJetonValide();
        adaptateurOIDC.recupereInformationsUtilisateur = async (_) => ({
          prenom: 'Jeanne',
          nom: 'Dupont',
          email: 'jeanne.dupont',
          siret: '1234',
        });
      });

      it('redirige vers la page qui lit la nouvelle session', async () => {
        const réponse = await requeteGet().expect(HttpStatusCode.Found).expect('Location', '/apres-authentification');
        const session = réponse.headers['set-cookie'][0].split(';')[0];
        const page = await request(serveur)
          .get(réponse.headers.location)
          .set('Cookie', session)
          .expect(HttpStatusCode.Ok);

        expect(page.text).toContain('id="apres-authentification"');
        expect(page.text).toContain('Jeanne');
      });

      it("ajoute les informations de l'utilisateur à la session", async () => {
        adaptateurOIDC.recupereInformationsUtilisateur = async (accessToken) => {
          if (accessToken === 'y') {
            return {
              prenom: 'Jeanne',
              nom: 'Dupont',
              email: 'jeanne.dupont',
              siret: '1234',
            };
          }
          throw new Error('Aurait du être appelé avec le bon access token');
        };

        const reponse = await requeteGet();

        const session = decodeSessionDuCookie(reponse, 0);
        expect(session).toBeDefined();
        expect(session.prenom).toBe('Jeanne');
        expect(session.nom).toBe('Dupont');
        expect(session.email).toBe('jeanne.dupont');
        expect(session.siret).toBe('1234');
      });

      it("indique si l'utilisateur utilise le MFA", async () => {
        const reponse = await requeteGet();

        const session = decodeSessionDuCookie(reponse, 0);
        expect(session.connexionAvecMFA).toBe(true);
      });

      it('ajoute un token JWT à la session', async () => {
        const reponse = await requeteGet();

        const session = decodeSessionDuCookie(reponse, 0);
        expect(session.token).toBe('tokenJWT-jeanne.dupont');
      });

      it('ajoute un tokenId AgentConnect à la session', async () => {
        const reponse = await requeteGet();

        const session = decodeSessionDuCookie(reponse, 0);
        expect(session.AgentConnectIdToken).toBe('tokenAgentConnect');
      });

      it('publie un évènement sur le bus', async () => {
        await requeteGet();

        const evenement = busEvenements.recupereEvenement(UtilisateurConnecte);

        expect(evenement?.emailHache).toBe('jeanne.dupont-hache');
        expect(evenement?.connexionAvecMFA).toBe(true);
      });
    });

    it("jette une erreur d'uthentification trop faible si la connexion ne s'est pas faite en MFA", async () => {
      adaptateurEnvironnement.oidc = {
        ...fauxAdaptateurEnvironnement.oidc,
        authentificationMultiFacteursDésactivée: () => false,
      };
      adaptateurOIDC.recupereJeton = async () => {
        return {
          idToken: 'tokenAgentConnect',
          accessToken: 'y',
          sujet: 'sujet',
          connexionAvecMFA: false,
          acr: 'eidas1',
        };
      };

      const reponse = await requeteGet();

      expect(reponse.status).toBe(HttpStatusCode.Forbidden);
      expect(reponse.text).toContain('sans double authentification');
    });

    it("jette une erreur 401 si le cookie AgentConnectInfo n'est pas défini", async () => {
      const reponse = await requeteGet().set('Cookie', []);

      expect(reponse.status).toBe(HttpStatusCode.Unauthorized);
    });

    it('jette une erreur 401 si quoi que ce soit se passe mal', async () => {
      adaptateurOIDC.recupereJeton = async () => {
        throw new Error('mauvais state');
      };

      const reponse = await requeteGet();

      expect(reponse.status).toBe(HttpStatusCode.Unauthorized);
    });

    describe("si l'utilisateur est inconnu", () => {
      it('ajoute un token contenant les informations du nouvel utilisateur et redirige vers la page de création de compte', async () => {
        récupèreUnJetonValide();

        const reponse = await requeteGet();

        expect(reponse.status).toBe(HttpStatusCode.Found);
        expect(reponse.headers.location).toBe('/creation-compte?token=tokenJWT-');
      });
    });
  });
});
