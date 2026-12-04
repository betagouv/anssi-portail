import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { financementCyberPME, guideDevsecops, guideZeroTrust } from '#tests/support/objetsPretsALEmploi';
import { EntrepotFinancementMemoire } from '#tests/support/persistance/entrepotFinancementMemoire';
import { EntrepotGuideMemoire } from '#tests/support/persistance/entrepotGuideMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

describe('Les pages publiques MSC', () => {
  let serveur: Server;

  beforeEach(() => {
    serveur = creeServeur(configurationDeTestDuServeur);
  });

  it('sert le sitemap XML avec les fiches publiques', async () => {
    const réponse = await request(serveur).get('/sitemap.xml').expect('Content-Type', /xml/u).expect(HttpStatusCode.Ok);

    expect(réponse.text).toContain('https://messervices.cyber.gouv.fr/ressources/reflexes-cyber');
  });

  it.each(['/catalogue', '/guides/zero-trust', '/nis2', '/collectivites', '/financements', '/financements/1'])(
    'rend %s avec les données documentaires',
    async (url) => {
      const entrepotGuide = new EntrepotGuideMemoire();
      const entrepotFinancement = new EntrepotFinancementMemoire();
      await entrepotGuide.ajoute(guideZeroTrust());
      await entrepotFinancement.ajoute(financementCyberPME);
      const serveur = creeServeur({ ...configurationDeTestDuServeur, entrepotGuide, entrepotFinancement });

      await request(serveur).get(url).expect('Content-Type', /html/u).expect(HttpStatusCode.Ok);
    }
  );

  it('redirige l’ancien lien de financement uniquement sur la liste', async () => {
    await request(serveur).get('/financements?idFinancement=1').expect(301).expect('Location', '/financements/1');
    await request(serveur).get('/financements/inconnu?idFinancement=1').expect(404);
  });

  it('rend le lien de partage de la liste des mini-tests dans le HTML serveur', async () => {
    const réponse = await request(serveur).get('/faire-le-test').expect(HttpStatusCode.Ok);

    expect(réponse.text).toContain('mailto:?subject=');
  });

  describe('sur demande de la page catalogue', () => {
    it('rend uniquement les cartes des guides publiés dans l’onglet initial', async () => {
      const entrepotGuide = new EntrepotGuideMemoire();
      const àVenir = guideDevsecops();
      àVenir.dateMiseAJour = Temporal.Now.instant().add({ hours: 24 });
      await entrepotGuide.ajoute(guideZeroTrust());
      await entrepotGuide.ajoute(àVenir);

      const réponse = await request(creeServeur({ ...configurationDeTestDuServeur, entrepotGuide }))
        .get('/catalogue')
        .expect(200);

      expect(réponse.text).toContain('href="/guides/zero-trust"');
      expect(réponse.text).not.toContain('href="/guides/devsecops"');
      expect(réponse.text).not.toContain('data-source="Catalogue"');
    });

    it('répond 200', async () => {
      const reponse = await request(serveur).get('/catalogue');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie un contenu html', async () => {
      const reponse = await request(serveur).get('/catalogue');

      expect(reponse.headers['content-type']).toBeDefined();
      expect(reponse.headers['content-type']).toMatch(/html/);
    });
  });

  describe('sur demande de la page favoris partagés', () => {
    it('répond 200', async () => {
      const reponse = await request(serveur).get('/favoris-partages/monSuperId');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie un contenu html', async () => {
      const reponse = await request(serveur).get('/favoris-partages/monSuperId');

      expect(reponse.headers['content-type']).toBeDefined();
      expect(reponse.headers['content-type']).toMatch(/html/);
    });
  });

  describe('sur demande de la page liste des contacts', () => {
    it('répond 200', async () => {
      const reponse = await request(serveur).get('/contacts');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie un contenu html', async () => {
      const reponse = await request(serveur).get('/contacts');

      expect(reponse.headers['content-type']).toBeDefined();
      expect(reponse.headers['content-type']).toMatch(/html/);
    });
  });

  describe('sur demande de la page contacts', () => {
    it('répond 200', async () => {
      const reponse = await request(serveur).get('/contacts/fr-idf');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie un contenu html', async () => {
      const reponse = await request(serveur).get('/contacts/fr-idf');

      expect(reponse.headers['content-type']).toBeDefined();
      expect(reponse.headers['content-type']).toMatch(/html/);
    });
  });

  describe("sur demande de l'ancienne page NIS2", () => {
    it('redirige vers la sélection de la nouvelle page NIS2', async () => {
      const reponse = await request(serveur).get('/directive-nis2');

      expect(reponse.status).toBe(HttpStatusCode.MovedPermanently);
      expect(reponse.headers.location).toBe('/nis2');
    });
  });

  describe("sur demande de la page de l'observatoire", () => {
    const serveurAvecObservatoire = (actif: boolean) =>
      creeServeur({
        ...configurationDeTestDuServeur,
        adaptateurEnvironnement: {
          ...configurationDeTestDuServeur.adaptateurEnvironnement,
          fonctionnalites: {
            ...configurationDeTestDuServeur.adaptateurEnvironnement.fonctionnalites,
            observatoire: () => actif,
          },
        },
      });

    it('affiche l’observatoire lorsque la fonctionnalité est activée', async () => {
      const reponse = await request(serveurAvecObservatoire(true)).get('/observatoire');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
      expect(reponse.text).toContain('<title>Observatoire');
    });

    it('répond 404 lorsque la fonctionnalité est désactivée', async () => {
      const reponse = await request(serveurAvecObservatoire(false)).get('/observatoire');

      expect(reponse.status).toBe(HttpStatusCode.NotFound);
    });
  });
});
