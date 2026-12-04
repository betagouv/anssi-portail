import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { fabriqueBusPourLesTests, MockBusEvenement } from '#tests/support/bus/busPourLesTests';
import { encodeSession } from '#tests/support/cookie';
import { configurationDeTestDuServeur, fauxRapporteur } from '#tests/support/fauxObjets';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotFavoriMemoire } from '#tests/support/persistance/entrepotFavoriMemoire';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { MiseAJourFavorisUtilisateur } from '@bus/miseAJourFavorisUtilisateur.js';

describe('La ressource des services et ressources favoris', () => {
  let serveur: Server;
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
      busEvenements,
      entrepotFavori,
      entrepotUtilisateur,
    });
  });

  describe('Sur requête DELETE', () => {
    it('refuse la requête en l’absence de session', async () => {
      await request(serveur)
        .delete(`/api/favoris/${encodeURIComponent('/services/mon-super-service')}`)
        .set('Host', 'msc.test')
        .set('Origin', 'http://msc.test')
        .expect(HttpStatusCode.Unauthorized);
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
