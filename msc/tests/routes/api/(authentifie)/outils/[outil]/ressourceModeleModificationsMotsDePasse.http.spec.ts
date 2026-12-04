import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { MockBusEvenement } from '#tests/support/bus/busPourLesTests';
import { encodeSession } from '#tests/support/cookie';
import { configurationDeTestDuServeur, fauxRapporteur } from '#tests/support/fauxObjets';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { OutilTéléchargé } from '@bus/evenements/outilTelecharge.js';

describe('La ressource du modèle de la liste des modifications des mots de passe', () => {
  let serveur: Server;
  let busEvenements: MockBusEvenement;
  let entrepotUtilisateur: EntrepotUtilisateur;

  beforeEach(async () => {
    vi.resetAllMocks();

    busEvenements = new MockBusEvenement(fauxRapporteur);
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();

    await entrepotUtilisateur.ajoute(jeanneDupont);

    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      busEvenements,
      entrepotUtilisateur,
    });
  });

  describe('sur une requête GET', () => {
    const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
    const récupèreModèle = async () =>
      request(serveur)
        .get('/api/outils/modele-modifications-mots-de-passe.xlsx')
        .set('Cookie', cookieJeanneDupont)
        .buffer(true)
        .parse((res, callback) => {
          const morceaux: Buffer[] = [];
          res.on('data', (morceau: Buffer) => morceaux.push(morceau));
          res.on('end', () => callback(null, Buffer.concat(morceaux)));
        });

    it('réponds 200', async () => {
      const { status } = await récupèreModèle();

      expect(status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie un contenu XLSX', async () => {
      const { headers } = await récupèreModèle();

      expect(headers['content-type']).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      expect(headers['content-disposition']).toBe('attachment; filename=modele-modifications-mots-de-passe.xlsx');
    });

    it('renvoie un fichier valide', async () => {
      const { body } = await récupèreModèle();

      expect(Buffer.isBuffer(body)).toBe(true);
    });

    it('configure le modèle grâce au service', async () => {
      const espion = vi.spyOn(configurationDeTestDuServeur.serviceModèleModificationMotsDePasse, 'génèreModèle');

      await récupèreModèle();

      expect(espion).toHaveBeenCalledExactlyOnceWith();
    });

    it('refuse un utilisateur non connecté', async () => {
      const { status } = await request(serveur).get('/api/outils/modele-modifications-mots-de-passe.xlsx');

      expect(status).toBe(HttpStatusCode.Unauthorized);
    });

    it('publie un évènement de téléchargement', async () => {
      await récupèreModèle();

      expect(busEvenements.aRecuUnEvenement(OutilTéléchargé)).toBe(true);
      const évènement = busEvenements.recupereEvenement(OutilTéléchargé);
      expect(évènement!.outil).toBe('modele-modifications-mots-de-passe.xlsx');
      expect(évènement!.email).toBe(jeanneDupont.email);
    });
  });
});
