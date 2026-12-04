import type { Server } from 'node:http';
import { Readable } from 'node:stream';
import { creeServeur } from '@api/msc/index.js';
import { MockBusEvenement } from '#tests/support/bus/busPourLesTests';
import { encodeSession } from '#tests/support/cookie';
import { configurationDeTestDuServeur, fauxAdaptateurCellar, fauxRapporteur } from '#tests/support/fauxObjets';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { EntrepotUtilisateur } from '@metier/entrepotUtilisateur.js';
import { OutilTéléchargé } from '@bus/evenements/outilTelecharge.js';
import { AdaptateurCellar, CleDuBucket } from '@infra/adaptateurCellar.js';

describe('La ressource du campagne de sensibilisation', () => {
  const contenuDuZip = Buffer.from('PK-contenu-factice');
  let serveur: Server;
  let busEvenements: MockBusEvenement;
  let entrepotUtilisateur: EntrepotUtilisateur;
  let cellar: AdaptateurCellar;
  let demandes: { nomDuFichier: string; cleDuBucket: CleDuBucket }[];

  const fabriqueServeur = (kitPresentDansCellar: boolean) => {
    demandes = [];
    cellar = {
      ...fauxAdaptateurCellar,
      getStream: async (nomDuFichier, cleDuBucket) => {
        demandes.push({ nomDuFichier, cleDuBucket });
        if (!kitPresentDansCellar) return undefined;
        return {
          flux: Readable.from([contenuDuZip]),
          typeDeContenu: 'application/zip',
          tailleDuContenu: contenuDuZip.length,
        };
      },
    };
    serveur = creeServeur({ ...configurationDeTestDuServeur, busEvenements, cellar, entrepotUtilisateur });
  };

  beforeEach(async () => {
    busEvenements = new MockBusEvenement(fauxRapporteur);
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    await entrepotUtilisateur.ajoute(jeanneDupont);
    fabriqueServeur(true);
  });

  describe('sur une requête GET', () => {
    const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'valide' });
    const récupèreKit = async () =>
      request(serveur)
        .get('/api/outils/campagne-de-sensibilisation')
        .set('Cookie', cookieJeanneDupont)
        .buffer(true)
        .parse((res, callback) => {
          const morceaux: Buffer[] = [];
          res.on('data', (morceau: Buffer) => morceaux.push(morceau));
          res.on('end', () => callback(null, Buffer.concat(morceaux)));
        });

    it('réponds 200', async () => {
      const { status } = await récupèreKit();

      expect(status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie un contenu ZIP à télécharger', async () => {
      const { headers } = await récupèreKit();

      expect(headers['content-type']).toBe('application/zip');
      expect(headers['content-disposition']).toBe('attachment; filename="ANSSI - Campagne de sensibilisation.zip"');
      expect(headers['content-length']).toBe(String(contenuDuZip.length));
    });

    it("renvoie le contenu de l'archive stockée dans le Cellar des ressources cyber", async () => {
      const { body } = await récupèreKit();

      expect(body).toEqual(contenuDuZip);
      expect(demandes).toEqual([
        { nomDuFichier: 'campagne-de-sensibilisation-V1.zip', cleDuBucket: 'RESSOURCES_CYBER' },
      ]);
    });

    it("réponds 404 si l'archive est absente du Cellar, sans publier d'évènement", async () => {
      fabriqueServeur(false);

      const { status } = await récupèreKit();

      expect(status).toBe(HttpStatusCode.NotFound);
      expect(busEvenements.naPasRecuDEvenement(OutilTéléchargé)).toBe(true);
    });

    it('refuse un utilisateur non connecté', async () => {
      const { status } = await request(serveur).get('/api/outils/campagne-de-sensibilisation');

      expect(status).toBe(HttpStatusCode.Unauthorized);
    });

    it('publie un évènement de téléchargement', async () => {
      await récupèreKit();

      expect(busEvenements.aRecuUnEvenement(OutilTéléchargé)).toBe(true);
      const évènement = busEvenements.recupereEvenement(OutilTéléchargé);
      expect(évènement!.outil).toBe('campagne-de-sensibilisation');
      expect(évènement!.email).toBe(jeanneDupont.email);
    });
  });
});
