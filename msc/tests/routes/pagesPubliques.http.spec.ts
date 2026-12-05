import type { Server } from 'node:http';
import { encodeSession } from '#tests/support/cookie';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { financementCyberPME, guideDevsecops, guideZeroTrust, jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotFinancementMemoire } from '#tests/support/persistance/entrepotFinancementMemoire';
import { EntrepotGuideMemoire } from '#tests/support/persistance/entrepotGuideMemoire';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { creeServeur } from '@http/serveur.js';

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

  it('rend uniquement les financements éligibles dans le HTML d’une session connectée', async () => {
    const entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    await entrepotUtilisateur.ajoute(jeanneDupont);
    const entrepotFinancement = new EntrepotFinancementMemoire();
    await entrepotFinancement.ajoute(financementCyberPME);
    const cookieJeanneDupont = encodeSession({ email: jeanneDupont.email, token: 'token' });
    const serveur = creeServeur({
      ...configurationDeTestDuServeur,
      entrepotUtilisateur,
      entrepotFinancement,
      adaptateurRechercheEntreprise: {
        ...configurationDeTestDuServeur.adaptateurRechercheEntreprise,
        rechercheOrganisation: async () => ({
          departement: 'Nord',
          nom: 'Friterie',
          siret: '13000766900018',
          codeTrancheEffectif: '21',
          codeSecteur: 'U',
          codeRegion: 'FR-HDF',
          estAssociation: false,
          estCollectivite: false,
          codeActivite: '62.01Z',
        }),
      },
    });
    await entrepotFinancement.ajoute({ ...financementCyberPME, id: 2, entitésÉligibles: ['TPE'] });

    const [anonyme, connectée] = await Promise.all([
      request(serveur).get('/financements').expect(200),
      request(serveur).get('/financements').set('Cookie', [cookieJeanneDupont]).expect(200),
    ]);

    expect(anonyme.text).toContain('href="/financements/2"');
    expect(connectée.text).toContain('href="/financements/1"');
    expect(connectée.text).not.toContain('href="/financements/2"');
  });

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
