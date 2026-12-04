import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { fabriqueBusPourLesTests, MockBusEvenement } from '#tests/support/bus/busPourLesTests';
import { ConstructeurDUtilisateur } from '#tests/support/constructeurs/constructeurDUtilisateur';
import { encodeSession } from '#tests/support/cookie';
import { configurationDeTestDuServeur, fauxRapporteur } from '#tests/support/fauxObjets';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { CampagneDeSensibilisationTéléchargée } from '@bus/evenements/campagneDeSensibilisationTelechargee.js';

describe('la ressource Évènements', () => {
  const URLDeBase = '/evenements';

  let serveur: Server;
  const requête = () => request.agent(serveur).set('Host', 'msc.test').set('Origin', 'http://msc.test');
  let entrepôtUtilisateur: EntrepotUtilisateurMemoire;
  let busÉvènements: MockBusEvenement;

  beforeEach(async () => {
    entrepôtUtilisateur = new EntrepotUtilisateurMemoire();
    await entrepôtUtilisateur.ajoute(jeanneDupont);

    busÉvènements = fabriqueBusPourLesTests(fauxRapporteur);

    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      entrepotUtilisateur: entrepôtUtilisateur,
      busEvenements: busÉvènements,
    });
  });

  describe('concernant la campagne de sensibilisation', () => {
    const URL = `${URLDeBase}/campagne-de-sensibilisation-telechargee`;

    it('répond 401 pour une requête non authentifiée', async () => {
      const réponse = await requête().post(URL);

      expect(réponse.status).toBe(HttpStatusCode.Unauthorized);
    });

    it('répond 400 pour une requête avec une charge utile invalide', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      const réponse = await requête().post(URL).set('Cookie', [cookieJeanneDupont]);

      expect(réponse.status).toBe(HttpStatusCode.BadRequest);
    });

    it('répond 201 pour une requête avec une charge utile valide', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      const réponse = await requête().post(URL).send({ avecLogo: true }).set('Cookie', [cookieJeanneDupont]);

      expect(réponse.status).toBe(HttpStatusCode.Created);
    });

    it('publie un évènement de téléchargement sans logo', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      await requête().post(URL).send({ avecLogo: false }).set('Cookie', [cookieJeanneDupont]);

      expect(busÉvènements.aRecuUnEvenement(CampagneDeSensibilisationTéléchargée)).toBe(true);
      const évènement = busÉvènements.recupereEvenement(CampagneDeSensibilisationTéléchargée);

      expect(évènement!.avecLogo).toBe(false);
    });

    it('publie un évènement de téléchargement avec logo', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      await requête().post(URL).send({ avecLogo: true }).set('Cookie', [cookieJeanneDupont]);

      expect(busÉvènements.aRecuUnEvenement(CampagneDeSensibilisationTéléchargée)).toBe(true);
      const évènement = busÉvènements.recupereEvenement(CampagneDeSensibilisationTéléchargée);

      expect(évènement!.avecLogo).toBe(true);
    });

    it('publie un évènement de téléchargement avec le mail utilisateur', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      await requête().post(URL).send({ avecLogo: true }).set('Cookie', [cookieJeanneDupont]);

      expect(busÉvènements.aRecuUnEvenement(CampagneDeSensibilisationTéléchargée)).toBe(true);
      const évènement = busÉvènements.recupereEvenement(CampagneDeSensibilisationTéléchargée);

      expect(évènement!.email).toBe(jeanneDupont.email);
    });

    it('publie un évènement sans le parcours pour un utilisateur sans parcours', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      await requête().post(URL).send({ avecLogo: true }).set('Cookie', [cookieJeanneDupont]);

      expect(busÉvènements.aRecuUnEvenement(CampagneDeSensibilisationTéléchargée)).toBe(true);
      const évènement = busÉvènements.recupereEvenement(CampagneDeSensibilisationTéléchargée);

      expect(évènement!.parcours).toBeUndefined();
    });

    it("publie un évènement avec le parcours de l'utilisateur", async () => {
      const utilisateurParcoursAllégé = new ConstructeurDUtilisateur()
        .avecLeParcours('allégé')
        .avecLEmail('allégé@servicepublic.fr')
        .construis();
      entrepôtUtilisateur.ajoute(utilisateurParcoursAllégé);
      const cookieUtilisateurParcoursAllégé = encodeSession({
        email: utilisateurParcoursAllégé.email,
        token: 'valide',
      });
      await requête().post(URL).send({ avecLogo: true }).set('Cookie', [cookieUtilisateurParcoursAllégé]);

      expect(busÉvènements.aRecuUnEvenement(CampagneDeSensibilisationTéléchargée)).toBe(true);
      const évènement = busÉvènements.recupereEvenement(CampagneDeSensibilisationTéléchargée);

      expect(évènement!.parcours).toBe('allégé');
    });
  });

  describe('concernant un évènement inconnu', () => {
    const URL = `${URLDeBase}/un-evenement-inconnu-123456ABCDEF`;

    it('répond 404', async () => {
      const réponse = await requête().post(URL);

      expect(réponse.status).toBe(HttpStatusCode.NotFound);
    });
  });
});
