import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { creeServeur } from '@api/msc/index.js';

import { configurationDeTestDuServeur } from './fauxObjets.js';

describe('La ressource pages portail', () => {
  let serveur: Express;

  beforeEach(() => {
    serveur = creeServeur(configurationDeTestDuServeur);
  });

  describe('sur demande de la page catalogue', () => {
    it('répond 200', async () => {
      const reponse = await request(serveur).get('/catalogue');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie un contenu html', async () => {
      const reponse = await request(serveur).get('/catalogue');

      expect(reponse.headers['content-type']).toBeDefined();
      expect(reponse.headers['content-type']).toMatch(/html/);
    });

    it('sert la page demandée', async () => {
      const reponse = await request(serveur).get('/catalogue');

      expect(reponse.text).toBe('/catalogue');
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

    it('sert la page demandée', async () => {
      const reponse = await request(serveur).get('/favoris-partages/monSuperId');

      expect(reponse.text).toBe('/favoris-partages');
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

    it('sert la page demandée', async () => {
      const reponse = await request(serveur).get('/contacts');

      expect(reponse.text).toBe('/contacts');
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

  describe("sur demande d'un guide", () => {
    it('répond un 200', async () => {
      const reponse = await request(serveur).get('/guides/zero-trust');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie un contenu html', async () => {
      const reponse = await request(serveur).get('/guides/zero-trust');

      expect(reponse.headers['content-type']).toBeDefined();
      expect(reponse.headers['content-type']).toMatch(/html/);
    });

    it('sert la page demandée', async () => {
      const reponse = await request(serveur).get('/guides/zero-trust');

      expect(reponse.text).toBe('/guides');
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
    it('sert le fichier HTML de Svelte', async () => {
      const reponse = await request(serveur).get('/observatoire');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
      expect(reponse.text).toBe('/observatoire');
    });
  });
});
