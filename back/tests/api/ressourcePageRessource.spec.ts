import { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { FournisseurChemin } from '@api/fournisseurChemin.js';
import { creeServeur } from '@api/msc/index.js';

import { configurationDeTestDuServeur, fauxFournisseurDeChemin, ressourceFactice } from './fauxObjets.js';

describe('La ressource page Service', () => {
  let serveur: Express;
  let fournisseurChemin: FournisseurChemin;

  beforeEach(() => {
    fournisseurChemin = fauxFournisseurDeChemin;
    serveur = creeServeur({
      ...configurationDeTestDuServeur,
      fournisseurChemin,
    });
  });

  describe("sur demande d'une page de ressource", () => {
    it('répond 200', async () => {
      const reponse = await request(serveur).get('/ressources/cyber-enjeux-pro');

      expect(reponse.status).toBe(HttpStatusCode.Ok);
    });

    it('renvoie un contenu html', async () => {
      const reponse = await request(serveur).get('/ressources/cyber-enjeux-pro');

      expect(reponse.headers['content-type']).toBeDefined();
      expect(reponse.headers['content-type']).toMatch(/html/);
    });

    it('sers le fichier html de jekyll', async () => {
      let idDemandé: string;
      vi.spyOn(fournisseurChemin.jekyll, 'page').mockImplementation((id: string) => {
        idDemandé = id;
        return ressourceFactice();
      });

      await request(serveur).get('/ressources/cyber-enjeux-pro');

      expect(idDemandé!).toBe('fiche-item-cyber');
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
    const ressource = vi.spyOn(fournisseurChemin.jekyll, 'page').mockReturnValue(ressourceFactice());
    const reponse = await request(serveur).get('/ressources/mallette-cyber');
    expect(reponse.status).toBe(HttpStatusCode.Ok);
    expect(ressource).toHaveBeenCalledWith('fiche-item-cyber');
  });

  it('sert une fiche avec des paramètres de requête', async () => {
    await request(serveur).get('/ressources/reflexes-cyber?utm_source=catalogue').expect(HttpStatusCode.Ok);
  });

  it('retourne une erreur 404 si la page n’est pas trouvée', async () => {
    const page404 = vi.spyOn(fournisseurChemin.jekyll, 'page404').mockReturnValue(ressourceFactice());

    const réponse = await request(serveur).get('/ressources/inconnu').accept('text/html');

    expect(réponse.status).toBe(HttpStatusCode.NotFound);
    expect(réponse.headers['content-type']).toBe('text/html; charset=utf-8');
    expect(page404).toHaveBeenCalledOnce();
  });
});
