import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { fabriqueMiddleware } from '@api/middlewares/middleware.js';
import { creeServeur } from '@api/msc/index.js';
import { MiseAJourFavorisUtilisateur } from '@bus/miseAJourFavorisUtilisateur.js';

import { fabriqueBusPourLesTests, MockBusEvenement } from '../../bus/busPourLesTests.js';
import { EntrepotFavoriMemoire } from '../../persistance/entrepotFavoriMemoire.js';
import { EntrepotUtilisateurMemoire } from '../../persistance/entrepotUtilisateurMemoire.js';
import { encodeSession } from '../cookie.js';
import {
  configurationDeTestDuServeur,
  fauxAdaptateurEnvironnement,
  fauxAdaptateurJWT,
  fauxMiddleware,
  fauxRapporteur,
} from '../fauxObjets.js';
import { jeanneDupont } from '../objetsPretsALEmploi.js';

describe('La ressource des services et ressources favoris', () => {
  let serveur: Express;
  let entrepotFavori: EntrepotFavoriMemoire;
  let entrepotUtilisateur: EntrepotUtilisateurMemoire;
  let cookieJeanneDupont: string;
  let busEvenements: MockBusEvenement;

  beforeEach(async () => {
    entrepotFavori = new EntrepotFavoriMemoire();
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    cookieJeanneDupont = encodeSession({
      email: jeanneDupont.email,
      token: 'token',
    });
    await entrepotUtilisateur.ajoute(jeanneDupont);
    busEvenements = fabriqueBusPourLesTests(fauxRapporteur);

    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      middleware: fabriqueMiddleware({
        adaptateurJWT: fauxAdaptateurJWT,
        adaptateurEnvironnement: fauxAdaptateurEnvironnement,
      }),
      busEvenements,
      entrepotFavori,
      entrepotUtilisateur,
    });
  });

  describe('Sur requête DELETE', () => {
    it('utilise le middleware de verification de JWT', async () => {
      let middelwareAppele = false;
      serveur = creeServeur({
        ...configurationDeTestDuServeur,
        entrepotUtilisateur,
        middleware: {
          ...fauxMiddleware,
          verifieJWT: async (_, __, suite) => {
            middelwareAppele = true;
            suite();
          },
        },
      });

      await request(serveur).delete(`/api/favoris/${encodeURIComponent('/services/mon-super-service')}`);

      expect(middelwareAppele).toBe(true);
    });

    it("supprime le favori de l'entrepot", async () => {
      await entrepotFavori.ajoute({
        idItemCyber: '/services/mon-super-service',
        utilisateur: jeanneDupont,
      });

      const reponse = await request(serveur)
        .delete(`/api/favoris/${encodeURIComponent('/services/mon-super-service')}`)
        .set('Host', 'msc.test')
        .set('Origin', 'http://msc.test')
        .set('Cookie', [cookieJeanneDupont]);

      expect(reponse.statusCode).toBe(HttpStatusCode.Ok);
      const favoris = await entrepotFavori.tousCeuxDeUtilisateur(jeanneDupont);
      expect(favoris).toHaveLength(0);
    });

    it('refuse la suppression depuis une autre origine', async () => {
      await request(serveur)
        .delete(`/api/favoris/${encodeURIComponent('/services/mon-super-service')}`)
        .set('Host', 'msc.test')
        .set('Origin', 'https://autre.test')
        .set('Cookie', [cookieJeanneDupont])
        .expect(HttpStatusCode.Forbidden);
    });

    it('publie un événement de mise à jour de la liste des favoris', async () => {
      await entrepotFavori.ajoute({
        idItemCyber: '/services/mon-super-service',
        utilisateur: jeanneDupont,
      });

      await request(serveur)
        .delete(`/api/favoris/${encodeURIComponent('/services/mon-super-service')}`)
        .set('Host', 'msc.test')
        .set('Origin', 'http://msc.test')
        .set('Cookie', [cookieJeanneDupont]);

      busEvenements.aRecuUnEvenement(MiseAJourFavorisUtilisateur);
      const evenement = busEvenements.recupereEvenement(MiseAJourFavorisUtilisateur);
      expect(evenement!.utilisateur).toBe(jeanneDupont);
    });
  });
});
