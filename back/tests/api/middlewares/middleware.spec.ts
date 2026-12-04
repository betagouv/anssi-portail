import { OutgoingHttpHeaders } from 'node:http';
import { Request, Response } from 'express';
import jsonwebtoken from 'jsonwebtoken';
import { createRequest, createResponse } from 'node-mocks-http';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpStatusCode } from '@anssi-portail/axios';

import { Utilisateur } from '@metier/utilisateur.js';
import { AdaptateurJWT } from '@api/adaptateurJWT.js';
import { fabriqueMiddleware, Middleware } from '@api/middlewares/middleware.js';
import { AdaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';

import { EntrepotUtilisateurMemoire } from '../../persistance/entrepotUtilisateurMemoire.js';
import { fauxAdaptateurEnvironnement, fauxAdaptateurHachage, fauxAdaptateurJWT } from '../fauxObjets.js';
import { jeanneDupont } from '../objetsPretsALEmploi.js';

const { JsonWebTokenError, TokenExpiredError } = jsonwebtoken;

describe('Le middleware', () => {
  let requete: Request & {
    emailUtilisateurCourant?: string;
    utilisateur?: Utilisateur | undefined;
  };
  let reponse: Response;
  let middleware: Middleware;
  let adaptateurJWT: AdaptateurJWT;
  let entrepotUtilisateur: EntrepotUtilisateurMemoire;
  let adaptateurEnvironnement: AdaptateurEnvironnement;

  beforeEach(() => {
    adaptateurJWT = { ...fauxAdaptateurJWT };
    requete = createRequest();
    reponse = createResponse();
    entrepotUtilisateur = new EntrepotUtilisateurMemoire();
    adaptateurEnvironnement = { ...fauxAdaptateurEnvironnement };
    middleware = fabriqueMiddleware({
      adaptateurJWT,
      adaptateurEnvironnement,
    });
  });

  describe("sur demande d'interdiction de mise en cache", () => {
    it('interdit la mise en cache', async () => {
      let headers: OutgoingHttpHeaders = {};
      const suite = () => {
        headers = reponse.getHeaders();
      };
      await middleware.interdisLaMiseEnCache(requete, reponse, suite);

      expect(headers['cache-control']).toBe('no-store, no-cache, must-revalidate, proxy-revalidate');
      expect(headers.pragma).toBe('no-cache');
      expect(headers.expires).toBe('0');
      expect(headers['surrogate-control']).toBe('no-store');
    });
  });

  describe('sur demande de validation du token JWT', () => {
    it("jette une erreur si le token n'est pas présent", async () => {
      const statutOriginal = reponse.status;

      vi.stubEnv('SECRET_JWT', 'monSecretJWT');
      const token = adaptateurJWT.genereToken({
        email: 'jeanne.dupont@beta.gouv.fr',
      });
      requete.session = { token };

      let statutRecu;
      reponse.sendStatus = (statut: number) => {
        statutRecu = statut;
        return statutOriginal(statut);
      };

      await middleware.verifieJWT(requete, reponse, () => {});

      expect(statutRecu).toBe(HttpStatusCode.Unauthorized);
    });

    it('jette une erreur si le token ne peut pas être décodé', async () => {
      const statutOriginal = reponse.status;

      adaptateurJWT.decode = () => {
        throw new JsonWebTokenError('Erreur de token');
      };
      requete.session = {
        token: 'unToken',
      };

      let statutRecu;
      reponse.sendStatus = (statut: number) => {
        statutRecu = statut;
        return statutOriginal(statut);
      };

      await middleware.verifieJWT(requete, reponse, () => {});

      expect(statutRecu).toBe(HttpStatusCode.Unauthorized);
    });

    it("ajoute l'email de l'utilisateur courant dans la requête", async () => {
      adaptateurJWT.decode = () => {
        return { email: 'jeanne.dupond@beta.gouv.fr' };
      };
      requete.session = {
        token: 'unToken',
      };

      await middleware.verifieJWT(requete, reponse, () => {});
      expect(requete.emailUtilisateurCourant).toBe('jeanne.dupond@beta.gouv.fr');
    });
  });

  describe('sur demande de validation du token JWT en cas de navigation', () => {
    it("redirige vers la page de connexion si le token n'est pas présent", async () => {
      requete.originalUrl = '/favoris?tri=recent';
      let urlRecu;
      // @ts-expect-error (on sait que redirect va être appelé avec une URL et pas un code HTTP dans ce cas)
      reponse.redirect = (url: string) => {
        urlRecu = url;
        return;
      };

      await middleware.verifieJWTNavigation(requete, reponse, () => {});

      expect(urlRecu).toBe('/connexion?urlRedirection=%2Ffavoris%3Ftri%3Drecent');
    });

    it('redirige vers la page de connexion si le token ne peut pas être décodé', async () => {
      adaptateurJWT.decode = () => {
        throw new JsonWebTokenError('Erreur de token');
      };
      requete.session = {
        token: 'unToken',
      };
      requete.originalUrl = '/ma-maturite';

      let urlRecu;
      // @ts-expect-error (on sait que redirect va être appelé avec une URL et pas un code HTTP dans ce cas)
      reponse.redirect = (url: string) => {
        urlRecu = url;
        return;
      };

      await middleware.verifieJWTNavigation(requete, reponse, () => {});

      expect(urlRecu).toBe('/connexion?urlRedirection=%2Fma-maturite');
    });
  });

  describe("sur demande d'ajout de l'utilisateur courant", () => {
    let adaptateurHachage: AdaptateurHachage;
    beforeEach(() => {
      adaptateurHachage = { ...fauxAdaptateurHachage };
      adaptateurJWT.decode = (token: string) => {
        if (token === 'token-invalide' || !token) {
          throw new JsonWebTokenError('erreur de token');
        }
        if (token === 'token-expire') {
          throw new TokenExpiredError('token expiré', new Date());
        }
        return {};
      };
    });

    it("ajoute l'utilisateur dont l'email est dans la session à la requête", async () => {
      requete.session = { email: jeanneDupont.email, token: 'valide' };
      await entrepotUtilisateur.ajoute(jeanneDupont);

      await middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage)(requete, reponse, () => {});

      expect(requete.utilisateur).toEqual(jeanneDupont);
      expect(reponse.statusCode).toBe(HttpStatusCode.Ok);
    });

    it('est indéfini si non défini dans la session', async () => {
      requete.session = {};
      await entrepotUtilisateur.ajoute(jeanneDupont);

      await middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage)(requete, reponse, () => {});

      expect(requete.utilisateur).toBeUndefined();
    });

    it('appelle la suite', async () => {
      let suiteAppelee = false;

      await middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage)(requete, reponse, () => {
        suiteAppelee = true;
      });

      expect(suiteAppelee).toBe(true);
    });

    it("n'essaie pas de hacher si l'email est absent", async () => {
      requete.session = {};
      adaptateurHachage.hache = (_) => {
        throw new Error();
      };
      let suiteAppelee = false;

      await middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage)(requete, reponse, () => {
        suiteAppelee = true;
      });

      expect(suiteAppelee).toBe(true);
    });

    it("renvoie une erreur 500 lorque l'entrepôt ne fonctionne pas", async () => {
      requete.session = { email: jeanneDupont.email, token: 'valide' };
      entrepotUtilisateur.echoueSurRechercheParMail();
      let suiteAppelee = false;

      await middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage)(requete, reponse, () => {
        suiteAppelee = true;
      });

      expect(reponse.statusCode).toBe(HttpStatusCode.InternalServerError);
      expect(suiteAppelee).toBe(false);
    });

    it('renvoie une erreur 401 lorsque le jeton est invalide', async () => {
      requete.session = { email: jeanneDupont.email, token: 'token-invalide' };
      let suiteAppelee = false;

      await middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage)(requete, reponse, () => {
        suiteAppelee = true;
      });

      expect(reponse.statusCode).toBe(HttpStatusCode.Unauthorized);
      expect(requete.utilisateur).toBeUndefined();
      expect(suiteAppelee).toBe(false);
    });

    it('nettoie silencieusement la session si le token est expiré', async () => {
      requete.session = { email: jeanneDupont.email, token: 'token-expire' };
      let suiteAppelee = false;
      let cookieNettoye = '';
      reponse.clearCookie = (nomCookieNettoye) => {
        cookieNettoye = nomCookieNettoye;
        return reponse;
      };

      await middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage)(requete, reponse, () => {
        suiteAppelee = true;
      });

      expect(requete.utilisateur).toBeUndefined();
      expect(suiteAppelee).toBe(true);
      expect(cookieNettoye).toBe('session');
      expect(requete.session).toBeNull();
    });

    it('n’ajoute pas d’utilisateur (mais n’échoue pas) s’il n’y a pas de token', async () => {
      requete.session = {};
      await entrepotUtilisateur.ajoute(jeanneDupont);
      let suiteAppelee = 0;

      await middleware.ajouteUtilisateurARequete(entrepotUtilisateur, adaptateurHachage)(requete, reponse, () => {
        suiteAppelee++;
      });

      expect(requete.utilisateur).toBeUndefined();
      expect(reponse.statusCode).toBe(HttpStatusCode.Ok);
      expect(suiteAppelee).toBe(1);
    });
  });
});
