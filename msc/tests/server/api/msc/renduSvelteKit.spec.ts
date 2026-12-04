import { encodeSession } from '#tests/support/cookie';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { MockCmsCrisp } from '#tests/support/mockCmsCrisp';
import { hectorDurant, jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotExigenceMemoire } from '#tests/support/persistance/entrepotExigenceMemoire';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

import { ExigenceNIS2 } from '@metier/nis2/exigence.js';
import { creeServeur } from '@api/msc/index.js';
import { EntrepôtArticleCrisp } from '@infra/blog/entrepotArticleCrisp.js';

const configuration = configurationDeTestDuServeur;

describe('Le rendu avec SvelteKit', () => {
  it('décode le jeton de session uniquement pour les requêtes rendues par SvelteKit', async () => {
    const decode = vi.fn(configuration.adaptateurJWT.decode);
    const serveur = creeServeur({ ...configuration, adaptateurJWT: { ...configuration.adaptateurJWT, decode } });
    const cookie = encodeSession({ token: 'valide' });

    await request(serveur).get('/_app/version.json').set('Cookie', cookie).expect(200);
    expect(decode).not.toHaveBeenCalled();

    await request(serveur).get('/mentions-legales').set('Cookie', cookie).expect(200);
    expect(decode).toHaveBeenCalledExactlyOnceWith('valide');
  });

  it('sert les mentions légales avec leur contenu et leur URL canonique', async () => {
    const serveur = creeServeur({ ...configuration });
    const réponse = await request(serveur).get('/mentions-legales').expect('Content-Type', /html/u).expect(200);

    expect(réponse.text).toContain('<h2>Éditeur</h2>');
    expect(réponse.text).toContain('<meta name="description" content="Consultez les mentions légales');
    expect(réponse.text).toMatch(/<link rel="canonical" href="[^"]*\/mentions-legales"/u);
  });

  it('sert le contenu et les métadonnées de la fiche Conseil Technique', async () => {
    const serveur = creeServeur({ ...configuration });
    const réponse = await request(serveur).get('/services/conseil-technique').expect(200);
    expect(réponse.text).toContain('<title>Conseil Technique</title>');
    expect(réponse.text).toContain('GovernmentService');
    expect(réponse.text).toContain('<code>conseil.technique [at] ssi.gouv.fr</code>');
    expect(réponse.text).toContain('Le service conseil technique est accessible à tous.');
    await request(serveur).get('/services/conseil-technique.html').expect('Location', '/services/conseil-technique');
  });

  it('sert la page NIS 2 et ses données de navigation avec une exigence du référentiel', async () => {
    const entrepotExigence = new EntrepotExigenceMemoire();
    const exigence = new ExigenceNIS2({
      reference: '1.1',
      contenu: 'Recenser les systèmes d’information',
      contenuEnAnglais: 'List information systems',
      objectifSecurite: 'Recensement',
      thematique: 'Inventaire',
      entitesCible: ['EntiteEssentielle'],
    });
    await entrepotExigence.ajoute(exigence);
    const serveur = creeServeur({ ...configuration, entrepotExigence });

    const page = await request(serveur).get('/nis2').expect(200);
    const données = await request(serveur).get('/nis2/__data.json').expect(200);

    expect(page.text).toContain(exigence.contenu);
    expect(données.text).toContain(exigence.contenu);
  });

  it('redirige le document et la navigation cliente vers ProConnect en conservant la destination', async () => {
    const serveur = creeServeur({
      ...configuration,
      adaptateurJWT: {
        ...configuration.adaptateurJWT,
        decode: () => {
          throw new Error('session expirée');
        },
      },
    });
    const chemin = '/campagne-de-sensibilisation';
    const destination = '/connexion?urlRedirection=' + encodeURIComponent(chemin + '?source=test');
    await request(serveur)
      .get(chemin + '?source=test')
      .expect(302)
      .expect('Location', destination);
    const cookie = encodeSession({ email: jeanneDupont.email, token: 'expiré' });
    const réponse = await request(serveur)
      .get(chemin + '/__data.json?source=test')
      .set('Cookie', cookie);
    expect(réponse.body).toMatchObject({ type: 'redirect', location: destination });
    await request(serveur).get('/mentions-legales').set('Cookie', cookie).expect(200);
  });

  it('adapte le lien vers la maturité à la session dès le rendu des mini-tests', async () => {
    const entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    await entrepotUtilisateur.ajoute(jeanneDupont);
    const serveur = creeServeur({ ...configuration, entrepotUtilisateur });
    const [anonyme, connectée] = await Promise.all([
      request(serveur).get('/faire-le-test').expect(200),
      request(serveur)
        .get('/faire-le-test')
        .set('Cookie', encodeSession({ email: jeanneDupont.email, token: 'valide' }))
        .expect(200),
    ]);

    expect(anonyme.text).toMatch(
      /data-cible="MaturiteCyber"[^>]*>(?:(?!data-cible=)[\s\S])*?<a[^>]*href="\/test-maturite"/u
    );
    expect(connectée.text).toMatch(
      /data-cible="MaturiteCyber"[^>]*>(?:(?!data-cible=)[\s\S])*?<a[^>]*href="\/ma-maturite"/u
    );
  });

  it('rend la campagne et isole les identités de deux requêtes concurrentes', async () => {
    const entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    await Promise.all([entrepotUtilisateur.ajoute(jeanneDupont), entrepotUtilisateur.ajoute(hectorDurant)]);
    const serveur = creeServeur({ ...configuration, entrepotUtilisateur });
    const [jeanne, hector] = await Promise.all(
      [jeanneDupont, hectorDurant].map((utilisateur) =>
        request(serveur)
          .get('/campagne-de-sensibilisation')
          .set('Cookie', encodeSession({ email: utilisateur.email, token: 'valide' }))
          .expect(200)
      )
    );
    expect(jeanne.text).toContain('Télécharger le kit');
    expect(jeanne.text).toContain(jeanneDupont.prenom);
    expect(jeanne.text).not.toContain(hectorDurant.prenom);
    expect(hector.text).toContain(hectorDurant.prenom);
    expect(hector.text).not.toContain(jeanneDupont.prenom);
    expect(jeanne.text).not.toContain(jeanneDupont.email);
  });

  it('vérifie la session sans recharger le profil lorsque Kit réutilise le layout', async () => {
    const entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    await entrepotUtilisateur.ajoute(jeanneDupont);
    const parEmailHache = vi.spyOn(entrepotUtilisateur, 'parEmailHache');
    const décode = vi.fn(configuration.adaptateurJWT.decode);
    const serveur = creeServeur({
      ...configuration,
      entrepotUtilisateur,
      adaptateurJWT: { ...configuration.adaptateurJWT, decode: décode },
    });
    const cookie = encodeSession({ email: jeanneDupont.email, token: 'valide' });

    await request(serveur)
      .get('/campagne-de-sensibilisation/__data.json?x-sveltekit-invalidated=01')
      .set('Cookie', cookie)
      .expect(200);
    expect(décode).toHaveBeenCalledExactlyOnceWith('valide');
    expect(parEmailHache).not.toHaveBeenCalled();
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
    const serveur = creeServeur({ ...configuration, entrepôtArticle });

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
    const serveur = creeServeur({ ...configuration, entrepôtArticle });

    await request(serveur).get('/kit-relais').expect(404);
    await request(serveur).get('/api/articles/kit-relais').expect(404);
  });

  it('signale une erreur du CMS pendant le rendu du kit relais', async () => {
    const erreur = new Error('CMS indisponible');
    const rapporteur = { erreur: vi.fn() };
    const cms = new MockCmsCrisp();
    vi.spyOn(cms, 'recupereArticle').mockRejectedValue(erreur);
    const entrepôtArticle = new EntrepôtArticleCrisp(cms, configuration.adaptateurEnvironnement, rapporteur);
    const serveur = creeServeur({ ...configuration, rapporteur, entrepôtArticle });

    await request(serveur).get('/kit-relais').expect(500);
    expect(rapporteur.erreur).toHaveBeenCalledExactlyOnceWith(erreur, 'SvelteKit');
  });

  it('compresse le HTML Kit et conserve le quota des API', async () => {
    const serveur = creeServeur({
      ...configuration,
      reseau: { ...configuration.reseau, trustProxy: 1, maxRequetesParMinuteAPI: 1 },
    });
    await request(serveur).get('/mentions-legales').set('Accept-Encoding', 'gzip').expect('Content-Encoding', 'gzip');
    await request(serveur).get('/api/articles/kit-relais').set('Forwarded', 'for=192.0.2.1').expect(200);
    await request(serveur).get('/api/annuaire/regions').set('Forwarded', 'for=192.0.2.1').expect(429);
    await request(serveur).get('/api/annuaire/regions').set('Forwarded', 'for=192.0.2.2').expect(200);
  });
});
