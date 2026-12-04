import { creeServeur } from '@api/msc/index.js';
import { encodeSession } from '#tests/support/cookie';
import { configurationDeTestDuServeur as configuration } from '#tests/support/fauxObjets';
import { jeanneDupont } from '#tests/support/objetsPretsALEmploi';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';
import jsonwebtoken from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

const { JsonWebTokenError, TokenExpiredError } = jsonwebtoken;
const encode = (token: string) => encodeSession({ email: jeanneDupont.email, token });
const serveur = (entrepotUtilisateur = new EntrepotUtilisateurMemoire()) =>
  creeServeur({
    ...configuration,
    entrepotUtilisateur,
    adaptateurJWT: {
      ...configuration.adaptateurJWT,
      decode: (token) => {
        if (token === 'invalide') throw new JsonWebTokenError('erreur de token');
        if (token === 'expiré') throw new TokenExpiredError('token expiré', new Date());
        return {};
      },
    },
  });

describe('La session HTTP', () => {
  it('redirige les visites connectées sans session valide', async () => {
    const application = serveur();
    for (const cookie of ['', encode('invalide')]) {
      await request(application)
        .get('/ma-maturite')
        .set('Cookie', cookie)
        .expect(302)
        .expect('Location', '/connexion?urlRedirection=%2Fma-maturite');
    }
  });

  it('interdit la mise en cache des pages', async () => {
    await request(serveur())
      .get('/mentions-legales')
      .expect(200)
      .expect('cache-control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
      .expect('pragma', 'no-cache')
      .expect('expires', '0')
      .expect('surrogate-control', 'no-store');
  });

  it('charge l’utilisateur de la session sur une API personnalisée', async () => {
    const entrepôt = new EntrepotUtilisateurMemoire();
    await entrepôt.ajoute(jeanneDupont);
    const recherche = vi.spyOn(entrepôt, 'parEmailHache');

    await request(serveur(entrepôt)).get('/api/profil').set('Cookie', encode('valide')).expect(200);
    expect(recherche).toHaveBeenCalledExactlyOnceWith(configuration.adaptateurHachage.hache(jeanneDupont.email));
  });

  it('ne recherche aucun profil en l’absence de jeton ou d’adresse', async () => {
    const entrepôt = new EntrepotUtilisateurMemoire();
    const recherche = vi.spyOn(entrepôt, 'parEmailHache');
    const application = serveur(entrepôt);

    await request(application).get('/api/financements').expect(200);
    await request(application)
      .get('/api/financements')
      .set('Cookie', encodeSession({ token: 'valide' }))
      .expect(200);
    expect(recherche).not.toHaveBeenCalled();
  });

  it('renvoie 500 si la recherche de l’utilisateur échoue', async () => {
    const entrepôt = new EntrepotUtilisateurMemoire();
    entrepôt.echoueSurRechercheParMail();

    await request(serveur(entrepôt)).get('/api/profil').set('Cookie', encode('valide')).expect(500);
  });

  it('refuse un jeton invalide sur une API personnalisée', async () => {
    await request(serveur()).get('/api/financements').set('Cookie', encode('invalide')).expect(401);
  });

  it('vide la session expirée et répond sans profil sur une API publique', async () => {
    const réponse = await request(serveur()).get('/api/financements').set('Cookie', encode('expiré')).expect(200);
    expect(réponse.headers['set-cookie']).toEqual(expect.arrayContaining([expect.stringMatching(/^session=;/u)]));
  });

  it('authentifie les téléchargements et retours sans rechercher l’utilisateur', async () => {
    const entrepôt = new EntrepotUtilisateurMemoire();
    const recherche = vi.spyOn(entrepôt, 'parEmailHache');
    const application = serveur(entrepôt);
    await request(application).get('/api/mesures.csv').set('Cookie', encode('valide')).expect(200);
    await request(application)
      .post('/api/outils/retours/modele-annuaire-de-crise.xlsx')
      .set('Cookie', encode('valide'))
      .send({ retour: 'POSITIF' })
      .expect(201);
    expect(recherche).not.toHaveBeenCalled();
  });

  it.each(['get', 'head'] as const)(
    'exige une session valide pour %s sur les résultats de maturité',
    async (méthode) => {
      const application = serveur();
      for (const cookie of ['', encode('expiré'), encode('invalide')]) {
        await request(application)[méthode]('/api/resultats-test').set('Cookie', cookie).expect(401);
      }
    }
  );

  it('garde le prévol des mini-tests accessible et applique CORS au refus du POST', async () => {
    const application = serveur();
    await request(application).options('/api/resultats-test').expect(204).expect('Access-Control-Allow-Origin', '*');
    await request(application)
      .post('/api/resultats-test')
      .set('Cookie', encode('invalide'))
      .send({})
      .expect(401)
      .expect('Access-Control-Allow-Origin', '*');
  });

  it('accepte une publication anonyme après expiration du jeton', async () => {
    const réponse = await request(serveur())
      .post('/api/resultats-test')
      .set('Cookie', encode('expiré'))
      .send({
        region: 'FR-NOR',
        secteur: 'J',
        tailleOrganisation: '51',
        reponses: {
          'prise-en-compte-risque': 2,
          pilotage: 3,
          budget: 5,
          'ressources-humaines': 3,
          'adoption-solutions': 2,
          posture: 3,
        },
      })
      .expect(201);
    expect(réponse.headers['set-cookie']).toEqual(expect.arrayContaining([expect.stringMatching(/^session=;/u)]));
  });

  it('renvoie le profil anonyme lorsqu’un jeton valide désigne un utilisateur absent', async () => {
    const réponse = await request(serveur()).get('/api/profil').set('Cookie', encode('valide')).expect(200);
    expect(réponse.body.email).toBeUndefined();
    expect(réponse.body.peutGererLesGuides).toBe(false);
  });
});
