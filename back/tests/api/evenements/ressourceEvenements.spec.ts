import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { creeServeur } from '@api/msc/index.js';
import { CampagneDeSensibilisationTéléchargée } from '@bus/evenements/campagneDeSensibilisationTelechargee.js';
import { PssiTéléchargée } from '@bus/evenements/pssiTelechargee.js';

import { fabriqueBusPourLesTests, MockBusEvenement } from '../../bus/busPourLesTests.js';
import { EntrepotUtilisateurMemoire } from '../../persistance/entrepotUtilisateurMemoire.js';
import { encodeSession } from '../cookie.js';
import { configurationDeTestDuServeur, fauxRapporteur } from '../fauxObjets.js';
import { ConstructeurDUtilisateur } from '../mesures/constructeurDUtilisateur.js';
import { jeanneDupont } from '../objetsPretsALEmploi.js';

describe('la ressource Évènements', () => {
  const URLDeBase = '/api/evenements';

  let serveur: Express;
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
      const réponse = await request(serveur).post(URL);

      expect(réponse.status).toBe(HttpStatusCode.Unauthorized);
    });

    it('répond 400 pour une requête avec une charge utile invalide', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      const réponse = await request(serveur).post(URL).set('Cookie', [cookieJeanneDupont]);

      expect(réponse.status).toBe(HttpStatusCode.BadRequest);
    });

    it('répond 201 pour une requête avec une charge utile valide', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      const réponse = await request(serveur).post(URL).send({ avecLogo: true }).set('Cookie', [cookieJeanneDupont]);

      expect(réponse.status).toBe(HttpStatusCode.Created);
    });

    it('publie un évènement de téléchargement sans logo', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      await request(serveur).post(URL).send({ avecLogo: false }).set('Cookie', [cookieJeanneDupont]);

      expect(busÉvènements.aRecuUnEvenement(CampagneDeSensibilisationTéléchargée)).toBe(true);
      const évènement = busÉvènements.recupereEvenement(CampagneDeSensibilisationTéléchargée);

      expect(évènement!.avecLogo).toBe(false);
    });

    it('publie un évènement de téléchargement avec logo', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      await request(serveur).post(URL).send({ avecLogo: true }).set('Cookie', [cookieJeanneDupont]);

      expect(busÉvènements.aRecuUnEvenement(CampagneDeSensibilisationTéléchargée)).toBe(true);
      const évènement = busÉvènements.recupereEvenement(CampagneDeSensibilisationTéléchargée);

      expect(évènement!.avecLogo).toBe(true);
    });

    it('publie un évènement de téléchargement avec le mail utilisateur', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      await request(serveur).post(URL).send({ avecLogo: true }).set('Cookie', [cookieJeanneDupont]);

      expect(busÉvènements.aRecuUnEvenement(CampagneDeSensibilisationTéléchargée)).toBe(true);
      const évènement = busÉvènements.recupereEvenement(CampagneDeSensibilisationTéléchargée);

      expect(évènement!.email).toBe(jeanneDupont.email);
    });

    it('publie un évènement sans le parcours pour un utilisateur sans parcours', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      await request(serveur).post(URL).send({ avecLogo: true }).set('Cookie', [cookieJeanneDupont]);

      expect(busÉvènements.aRecuUnEvenement(CampagneDeSensibilisationTéléchargée)).toBe(true);
      const évènement = busÉvènements.recupereEvenement(CampagneDeSensibilisationTéléchargée);

      expect(évènement!.parcours).toBeUndefined();
    });

    it("publie un évènement avec le parcours de l'utilisateur", async () => {
      const utilisateurParcoursAllégé = new ConstructeurDUtilisateur()
        .avecLeParcours('allégé')
        .avecLEmail('allégé@servicepublic.fr')
        .construis();
      await entrepôtUtilisateur.ajoute(utilisateurParcoursAllégé);
      const cookieUtilisateurParcoursAllégé = encodeSession({
        email: utilisateurParcoursAllégé.email,
        token: 'valide',
      });
      await request(serveur).post(URL).send({ avecLogo: true }).set('Cookie', [cookieUtilisateurParcoursAllégé]);

      expect(busÉvènements.aRecuUnEvenement(CampagneDeSensibilisationTéléchargée)).toBe(true);
      const évènement = busÉvènements.recupereEvenement(CampagneDeSensibilisationTéléchargée);

      expect(évènement!.parcours).toBe('allégé');
    });
  });

  describe('concernant la PSSI', () => {
    const URL = `${URLDeBase}/pssi-telechargee`;

    it('répond 401 pour une requête non authentifiée', async () => {
      const réponse = await request(serveur).post(URL);

      expect(réponse.status).toBe(HttpStatusCode.Unauthorized);
    });

    it('répond 400 pour une requête avec un champ inattendu', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      const réponse = await request(serveur).post(URL).send({ nom: 'Mairie' }).set('Cookie', [cookieJeanneDupont]);

      expect(réponse.status).toBe(HttpStatusCode.BadRequest);
      expect(busÉvènements.naPasRecuDEvenement(PssiTéléchargée)).toBe(true);
    });

    it('répond 201 pour une requête sans corps', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      const réponse = await request(serveur).post(URL).set('Cookie', [cookieJeanneDupont]);

      expect(réponse.status).toBe(HttpStatusCode.Created);
    });

    it('publie un évènement de téléchargement avec le mail utilisateur', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      await request(serveur).post(URL).set('Cookie', [cookieJeanneDupont]);

      expect(busÉvènements.aRecuUnEvenement(PssiTéléchargée)).toBe(true);
      const évènement = busÉvènements.recupereEvenement(PssiTéléchargée);

      expect(évènement!.email).toBe(jeanneDupont.email);
    });

    it('publie un évènement sans le parcours pour un utilisateur sans parcours', async () => {
      const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
      await request(serveur).post(URL).set('Cookie', [cookieJeanneDupont]);

      const évènement = busÉvènements.recupereEvenement(PssiTéléchargée);

      expect(évènement!.parcours).toBeUndefined();
    });

    it("publie un évènement avec le parcours de l'utilisateur", async () => {
      const utilisateurParcoursAllégé = new ConstructeurDUtilisateur()
        .avecLeParcours('allégé')
        .avecLEmail('allégé@servicepublic.fr')
        .construis();
      await entrepôtUtilisateur.ajoute(utilisateurParcoursAllégé);
      const cookieUtilisateurParcoursAllégé = encodeSession({
        email: utilisateurParcoursAllégé.email,
        token: 'valide',
      });
      await request(serveur).post(URL).set('Cookie', [cookieUtilisateurParcoursAllégé]);

      const évènement = busÉvènements.recupereEvenement(PssiTéléchargée);

      expect(évènement!.parcours).toBe('allégé');
    });
  });

  describe('concernant un évènement inconnu', () => {
    const URL = `${URLDeBase}/un-evenement-inconnu-123456ABCDEF`;

    it('répond 404', async () => {
      const réponse = await request(serveur).post(URL);

      expect(réponse.status).toBe(HttpStatusCode.NotFound);
    });
  });
});
