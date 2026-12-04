import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotFavoriMemoire } from '#tests/support/persistance/entrepotFavoriMemoire';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';

describe('La ressource des favoris partagés', () => {
  let serveur: Server;
  let entrepotFavori: EntrepotFavoriMemoire;
  let entrepotUtilisateur: EntrepotUtilisateur;
  let idListeFavoris: string | undefined;

  beforeEach(async () => {
    entrepotFavori = new EntrepotFavoriMemoire();
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      entrepotFavori,
      entrepotUtilisateur,
    });
    await entrepotUtilisateur.ajoute(jeanneDupont);
    idListeFavoris = jeanneDupont.idListeFavoris;
    await entrepotFavori.ajoute({
      utilisateur: jeanneDupont,
      idItemCyber: '/services/mon-super-service',
    });
    await entrepotFavori.ajoute({
      utilisateur: jeanneDupont,
      idItemCyber: '/services/mon-autre-super-service',
    });
  });

  describe('sur requête GET', () => {
    it('répond 200', async () => {
      const reponse = await request(serveur).get(`/api/favoris-partages/${idListeFavoris}`);

      expect(reponse.statusCode).toBe(HttpStatusCode.Ok);
    });

    it("retourne les favoris de l'utilisateur qui a partagé sa liste", async () => {
      const reponse = await request(serveur).get(`/api/favoris-partages/${idListeFavoris}`);

      expect(reponse.body.prenom).toBe('Jeanne');
      expect(reponse.body.favorisPartages).toEqual([
        '/services/mon-super-service',
        '/services/mon-autre-super-service',
      ]);
    });

    it('répond 404 si aucun utilisateur ne possède cet id de liste de favoris', async () => {
      const reponse = await request(serveur).get(`/api/favoris-partages/${randomUUID()}`);

      expect(reponse.statusCode).toBe(HttpStatusCode.NotFound);
    });

    it("retourne 404 si l'id de la liste de favoris n'est pas un uuid", async () => {
      const reponse = await request(serveur).get(`/api/favoris-partages/pasunuuid`);

      expect(reponse.statusCode).toBe(HttpStatusCode.NotFound);
    });
  });
});
