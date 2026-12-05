import type { Server } from 'node:http';
import { encodeSession, enObjet } from '#tests/support/cookie';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { creeServeur } from '@http/serveur.js';

describe('La ressource de la page connexion', () => {
  let serveur: Server;

  beforeEach(() => {
    serveur = creeServeur(configurationDeTestDuServeur);
  });

  describe('sur demande de la page', () => {
    it('répond 200', async () => {
      const reponse = await request(serveur).get('/connexion');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie un contenu html', async () => {
      const reponse = await request(serveur).get('/connexion');

      expect(reponse.headers['content-type']).toBeDefined();
      expect(reponse.headers['content-type']).toMatch(/html/);
    });

    it('affiche le bouton de connexion ProConnect', async () => {
      const réponse = await request(serveur).get('/connexion');
      expect(réponse.text).toContain('href="/oidc/connexion"');
    });

    it('charge le compteur uniquement pour une illustration de parcours et le rend dans le HTML', async () => {
      const dernierNombreDeDiagnostics = vi.fn(async () => ({ total: 1234, date: new Date('2026-11-30') }));
      const application = creeServeur({
        ...configurationDeTestDuServeur,
        adaptateurObservatoireMAC: { dernierNombreDeDiagnostics },
        adaptateurStatistiqueParcours: { nombreDeParcoursDémarrés: async () => 99 },
      });

      await request(application).get('/connexion').expect(200);
      expect(dernierNombreDeDiagnostics).not.toHaveBeenCalled();

      const réponse = await request(application).get('/connexion').query({ urlRedirection: '/modules/1' }).expect(200);
      expect(réponse.text).toContain('+1300 organisations accompagnées');
      expect(dernierNombreDeDiagnostics).toHaveBeenCalledOnce();
    });

    it.each(['/ma-maturite', '/parcours-complet', '/favoris?tri=recent#liste', '/modules/42', '/mesures/une-mesure/'])(
      'accepte la destination connectée %s',
      async (urlRedirection) => {
        await request(serveur).get('/connexion').query({ urlRedirection }).expect(HttpStatusCode.Ok);
      }
    );

    it('redirige la navigation cliente si la destination est une page publique', async () => {
      const réponse = await request(serveur)
        .get('/connexion/__data.json')
        .query({ urlRedirection: '/mentions-legales' });
      expect(réponse.body).toMatchObject({ type: 'redirect', status: 302, location: '/connexion' });
    });

    it('accepte une URL absolue de la même origine', async () => {
      await request(serveur)
        .get('/connexion')
        .set('Host', 'portail.example.test')
        .query({ urlRedirection: 'http://portail.example.test/favoris' })
        .expect(HttpStatusCode.Ok);
    });

    it.each([
      '/catalogue',
      '/?',
      '/modules/42/details',
      'https://example.com/favoris',
      '//example.com/favoris',
      'javascript:alert(1)',
      'http://[',
    ])('refuse la destination %s', async (urlRedirection) => {
      await request(serveur)
        .get('/connexion')
        .query({ urlRedirection })
        .expect(HttpStatusCode.Found)
        .expect('Location', '/connexion');
    });

    it('refuse plusieurs destinations même si chacune est autorisée', async () => {
      await request(serveur)
        .get('/connexion?urlRedirection=/favoris&urlRedirection=/ma-maturite')
        .expect(HttpStatusCode.Found)
        .expect('Location', '/connexion');
    });

    it("supprime la session de l'utilisateur", async () => {
      const cookieSession = encodeSession({ token: 'token-session' });

      const reponse = await request(serveur).get('/connexion').set('Cookie', [cookieSession]);

      const headerCookie = reponse.headers['set-cookie'];
      expect(headerCookie).toBeDefined();
      const cookieSessionDecode = enObjet(headerCookie[0]);
      expect(cookieSessionDecode.session).toBe('');
    });
  });
});
