import { createServer } from 'node:http';
import compression from 'compression';

import type { ConfigurationServeur } from '../configurationServeur.js';
import { ancienneRoute } from './anciennesUrls.js';
import { empêcheLaMiseEnCache, estRessourceStatique, prépareEntêtesStatiques, protègeLesEntêtes } from './entetes.js';
import { gestionnaireSvelteKit } from './gestionnaireSvelteKit.js';
import { détermineProtocole, type MiddlewareNode, type RequêteMSC } from './requete.js';
import { contrôleRéseau } from './reseau.js';
import { chargeSession } from './session.js';

const cheminsConnexion = new Set([
  '/connexion',
  '/connexion/__data.json',
  '/apres-authentification',
  '/apres-authentification/__data.json',
  '/oidc/connexion',
  '/oidc/deconnexion',
  '/oidc/apres-authentification',
  '/oidc/apres-deconnexion',
]);

export const creeServeur = (configuration: ConfigurationServeur) => {
  const { adaptateurEnvironnement, rapporteur, reseau } = configuration;
  const compresse = compression() as unknown as MiddlewareNode;
  const sécurise = protègeLesEntêtes(adaptateurEnvironnement);
  const autorise = contrôleRéseau(reseau);
  const session = chargeSession(adaptateurEnvironnement);
  const serveur = createServer();
  const délègue = gestionnaireSvelteKit(configuration, serveur);

  return serveur.on('request', (requête: RequêteMSC, réponse) => {
    const signale = (erreur: unknown) => {
      rapporteur.erreur(erreur, 'Serveur HTTP');
      if (réponse.headersSent) return réponse.destroy();
      réponse.statusCode = 500;
      réponse.end('Internal Server Error');
    };

    const traite = async () => {
      requête.protocol = détermineProtocole(requête, reseau.trustProxy);
      const url = requête.url ?? '/';
      const chemin = url.split('?', 1)[0];
      empêcheLaMiseEnCache(réponse);
      if (!autorise(requête, réponse, chemin)) return;

      const redirection = ancienneRoute(chemin);
      if (redirection) {
        réponse.statusCode = 301;
        réponse.setHeader('Location', redirection);
        réponse.end();
        return;
      }

      if (estRessourceStatique(chemin)) {
        prépareEntêtesStatiques(chemin, requête, réponse);
      } else if (adaptateurEnvironnement.maintenance.actif() && !cheminsConnexion.has(chemin.replace(/\/+$/u, ''))) {
        réponse.statusCode = 503;
      }
      if (!réponse.writableEnded) await délègue(requête, réponse);
    };

    try {
      compresse(requête, réponse, (erreur) => {
        if (erreur) return signale(erreur);
        sécurise(requête, réponse, (erreur) => {
          if (erreur) return signale(erreur);
          session(requête, réponse, (erreur) => {
            if (erreur) return signale(erreur);
            void traite().catch(signale);
          });
        });
      });
    } catch (erreur) {
      signale(erreur);
    }
  });
};
