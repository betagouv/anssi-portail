import { creeServeur } from '@api/msc/index.js';
import { encodeSession } from '#tests/support/cookie';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

describe('La configuration de notre serveur', () => {
  it('compresse les réponses', async () => {
    const serveur = creeServeur(configurationDeTestDuServeur);

    const { headers: entetes } = await request(serveur).get('/').set('Accept-Encoding', 'gzip, deflate, br, zstd');

    expect(entetes['content-encoding']).toBe('br');
    expect(entetes['vary']).toBe('Accept-Encoding');
  });

  describe('pour le chemin racine', () => {
    it('sert correctement le chemin racine', async () => {
      const serveur = creeServeur(configurationDeTestDuServeur);

      const réponse = await request(serveur).get('/');

      expect(réponse.statusCode).toBe(HttpStatusCode.Ok);
    });

    it('redirige vers tableau de bord pour un utilisateur connecté', async () => {
      const entrepôtUtilisateur = new EntrepotUtilisateurMemoire();
      await entrepôtUtilisateur.ajoute(jeanneDupont);

      const serveur = creeServeur({ ...configurationDeTestDuServeur, entrepotUtilisateur: entrepôtUtilisateur });

      const cookie = encodeSession({ email: jeanneDupont.email, token: 'token' });
      const réponse = await request(serveur).get('/').set('Cookie', [cookie]).send();

      expect(réponse.statusCode).toBe(HttpStatusCode.Found);
      expect(réponse.headers.location).toBe('/tableau-de-bord');
    });
  });

  it.each([
    ['///////////', '/'],
    ['///?source=a%2Fb&source=c', '/?source=a%2Fb&source=c'],
  ])('redirige le chemin racine %s vers %s', async (chemin, destination) => {
    const serveur = creeServeur(configurationDeTestDuServeur);

    const réponse = await request(serveur).get(chemin);

    expect(réponse.statusCode).toBe(HttpStatusCode.PermanentRedirect);
    expect(réponse.headers.location).toBe(destination);
  });

  it.each([
    ['/catalogue/', '/catalogue'],
    ['/catalogue/?param=value', '/catalogue?param=value'],
  ])('redirige %s vers %s', async (chemin, destination) => {
    const serveur = creeServeur(configurationDeTestDuServeur);

    const réponse = await request(serveur).get(chemin);

    expect(réponse.statusCode).toBe(HttpStatusCode.PermanentRedirect);
    expect(new URL(réponse.headers.location, réponse.request.url).href).toBe(
      new URL(destination, réponse.request.url).href
    );
  });

  it("redirige vers l'URL voulue sans slash final", async () => {
    const serveur = creeServeur(configurationDeTestDuServeur);

    const réponse = await request(serveur).get('/guides');

    expect(réponse.statusCode).toBe(HttpStatusCode.MovedPermanently);
    expect(réponse.headers.location).toBe('/catalogue');
  });

  it("redirige vers l'URL voulue avec slash final", async () => {
    const serveur = creeServeur(configurationDeTestDuServeur);

    const réponse = await request(serveur).get('/guides/');

    expect(réponse.statusCode).toBe(HttpStatusCode.MovedPermanently);
    expect(réponse.headers.location).toBe('/catalogue');
  });

  it('redirige URL inconnue sans slash final vers une 404', async () => {
    const serveur = creeServeur(configurationDeTestDuServeur);

    const réponse = await request(serveur).get('/monurlquinexistepas');

    expect(réponse.statusCode).toBe(HttpStatusCode.NotFound);
  });

  it('redirige URL inconnue avec slash final vers une 404', async () => {
    const serveur = creeServeur(configurationDeTestDuServeur);

    const réponse = await request(serveur).get('/monurlquinexistepas/');

    expect(réponse.statusCode).toBe(HttpStatusCode.NotFound);
  });

  it('redirige URL connue avec des paramètres vers la nouvelle URL', async () => {
    const serveur = creeServeur(configurationDeTestDuServeur);

    const réponse = await request(serveur).get('/cyberdepart?email=test@mail.com');

    expect(réponse.statusCode).toBe(HttpStatusCode.MovedPermanently);
    expect(réponse.headers.location).toBe('/parcours-cyberdepart');
  });
});
