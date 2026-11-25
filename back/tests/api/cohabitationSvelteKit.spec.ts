import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

import { fabriqueMiddleware } from '@api/middlewares/middleware.js';
import { creeServeur } from '@api/msc/index.js';
import { EntrepôtArticleCrisp } from '@infra/blog/entrepotArticleCrisp.js';

import { MockCmsCrisp } from '../mockCmsCrisp.js';
import { configurationDeTestDuServeur, fauxAdaptateurEnrichissement } from './fauxObjets.js';

const configuration = configurationDeTestDuServeur;
const middleware = fabriqueMiddleware({ ...configuration, adaptateurEnrichissement: fauxAdaptateurEnrichissement });

describe('La cohabitation de SvelteKit avec Express', () => {
  it('sert les mentions légales avec leur contenu et leur URL canonique', async () => {
    const serveur = creeServeur({ ...configuration, middleware });
    const réponse = await request(serveur).get('/mentions-legales').expect('Content-Type', /html/u).expect(200);

    expect(réponse.text).toContain('<h2>Éditeur</h2>');
    expect(réponse.text).toMatch(/<link rel="canonical" href="[^"]*\/mentions-legales"/u);
  });

  it('sert le contenu et les métadonnées de la fiche Conseil Technique', async () => {
    const serveur = creeServeur({ ...configuration, middleware });
    const réponse = await request(serveur).get('/services/conseil-technique').expect(200);
    expect(réponse.text).toContain('<title>Conseil Technique</title>');
    expect(réponse.text).toContain('GovernmentService');
    expect(réponse.text).toContain('<code>conseil.technique [at] ssi.gouv.fr</code>');
    expect(réponse.text).toContain('Le service conseil technique est accessible à tous.');
    await request(serveur).get('/services/conseil-technique.html').expect('Location', '/services/conseil-technique');
  });

  it('rend le kit relais avec les mêmes données et le même cache que l’API articles', async () => {
    const kit = {
      titre: 'Le kit relais',
      description: 'Les supports de communication',
      contenu: '<p>Supports de communication</p>',
      tableDesMatières: [],
    };
    const cms = new MockCmsCrisp();
    const lectureCrisp = vi.spyOn(cms, 'recupereArticle').mockResolvedValue({
      titre: kit.titre,
      description: kit.description,
      contenu: kit.contenu + '<script>indesirable()</script>',
      tableDesMatieres: [],
    });
    const entrepôtArticle = new EntrepôtArticleCrisp(
      cms,
      configuration.adaptateurEnvironnement,
      configuration.rapporteur
    );
    const serveur = creeServeur({ ...configuration, middleware, entrepôtArticle });

    const réponse = await request(serveur).get('/kit-relais').expect(200);
    expect(réponse.text).toContain('<title>Le kit relais | MesServicesCyber</title>');
    expect(réponse.text).toContain('<meta name="description" content="Les supports de communication"');
    expect(réponse.text).toContain(kit.contenu);
    expect(réponse.text).not.toContain('indesirable()');
    await request(serveur).get('/api/articles/kit-relais').expect(200, kit);
    expect(lectureCrisp).toHaveBeenCalledExactlyOnceWith('le-kit-relais-messervicescyber');
  });

  it('retourne 404 pour le kit relais introuvable dans Crisp', async () => {
    const cms = new MockCmsCrisp();
    vi.spyOn(cms, 'recupereArticle').mockRejectedValue({ isAxiosError: true, response: { status: 404 } });
    const entrepôtArticle = new EntrepôtArticleCrisp(
      cms,
      configuration.adaptateurEnvironnement,
      configuration.rapporteur
    );
    const serveur = creeServeur({ ...configuration, middleware, entrepôtArticle });

    await request(serveur).get('/kit-relais').expect(404);
    await request(serveur).get('/api/articles/kit-relais').expect(404);
  });

  it('signale une erreur du CMS pendant le rendu du kit relais', async () => {
    const erreur = new Error('CMS indisponible');
    const rapporteur = { erreur: vi.fn() };
    const cms = new MockCmsCrisp();
    vi.spyOn(cms, 'recupereArticle').mockRejectedValue(erreur);
    const entrepôtArticle = new EntrepôtArticleCrisp(cms, configuration.adaptateurEnvironnement, rapporteur);
    const serveur = creeServeur({ ...configuration, middleware, rapporteur, entrepôtArticle });

    await request(serveur).get('/kit-relais').expect(500);
    expect(rapporteur.erreur).toHaveBeenCalledExactlyOnceWith(erreur, 'SvelteKit');
  });

  it('compresse le HTML Kit et conserve le quota des API Express', async () => {
    const serveur = creeServeur({
      ...configuration,
      middleware,
      reseau: { ...configuration.reseau, trustProxy: 1, maxRequetesParMinuteAPI: 1 },
    });
    await request(serveur).get('/mentions-legales').set('Accept-Encoding', 'gzip').expect('Content-Encoding', 'gzip');
    await request(serveur).get('/api/articles/kit-relais').set('Forwarded', 'for=192.0.2.1').expect(200);
    await request(serveur).get('/api/infos-site').set('Forwarded', 'for=192.0.2.1').expect(429);
    await request(serveur).get('/api/infos-site').set('Forwarded', 'for=192.0.2.2').expect(200);
  });
});
