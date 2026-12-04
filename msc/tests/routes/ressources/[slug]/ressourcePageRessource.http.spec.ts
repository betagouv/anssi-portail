import type { Server } from 'node:http';
import { creeServeur } from '@api/msc/index.js';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

describe('La ressource page Service', () => {
  let serveur: Server;

  beforeEach(() => {
    serveur = creeServeur(configurationDeTestDuServeur);
  });

  describe("sur demande d'une page de ressource", () => {
    it('répond 200', async () => {
      const reponse = await request(serveur).get('/ressources/reflexes-cyber');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie un contenu html', async () => {
      const reponse = await request(serveur).get('/ressources/reflexes-cyber');

      expect(reponse.headers['content-type']).toBeDefined();
      expect(reponse.headers['content-type']).toMatch(/html/);
    });

    it('rend le titre de la fiche en HTML', async () => {
      const réponse = await request(serveur).get('/ressources/reflexes-cyber');
      expect(réponse.text).toContain('<title>Réflexes Cyber</title>');
    });
  });

  it.each(
    ['cyber-enjeux', 'cyber-enjeux-pro', 'reflexes-cyber', 'secnumedu'].flatMap((id) =>
      ['', '/'].map((suffixe) => ({ id, suffixe }))
    )
  )(
    "redirige l'ancienne URL HTML de $id avec le suffixe '$suffixe' vers l'URL sans extension",
    async ({ id, suffixe }) => {
      const reponse = await request(serveur).get(`/ressources/${id}.html${suffixe}`);

      expect(reponse.status).toBe(HttpStatusCode.MovedPermanently);
      expect(reponse.headers.location).toBe(`/ressources/${id}`);
    }
  );

  it.each(['', '/', '.html', '.html/'])('redirige la mallette depuis le suffixe %s', async (suffixe) => {
    const reponse = await request(serveur).get('/ressources/malette-cyber' + suffixe);
    expect(reponse.status).toBe(HttpStatusCode.MovedPermanently);
    expect(reponse.headers.location).toBe('/ressources/mallette-cyber');
  });
  it('sert la nouvelle page de la mallette', async () => {
    const reponse = await request(serveur).get('/ressources/mallette-cyber');
    expect(reponse.status).toBe(HttpStatusCode.Ok);
    expect(reponse.text).toContain('La Mallette Cyber');
  });

  it('retourne une erreur 404 si la page n’est pas trouvée', async () => {
    const réponse = await request(serveur).get('/ressources/inconnu').accept('text/html');

    expect(réponse.status).toBe(HttpStatusCode.NotFound);
    expect(réponse.headers['content-type']).toMatch(/^text\/html/u);
    expect(réponse.text).toContain('page est introuvable');
  });
});
