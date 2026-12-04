import type { IncomingMessage, ServerResponse } from 'node:http';
import helmet from 'helmet';
import onHeaders from 'on-headers';

import type { AdaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';

export const protègeLesEntêtes = (environnement: AdaptateurEnvironnement) =>
  helmet({
    contentSecurityPolicy: {
      directives: {
        connectSrc: ["'self'", 'https://stats.beta.gouv.fr', 'https://sentry.incubateur.net'],
        imgSrc: [
          "'self'",
          'https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com',
          'https://storage.crisp.chat',
          environnement.urlCellar.ressourcesCyber(),
          'data:',
          'blob:',
        ],
        mediaSrc: [
          "'self'",
          'https://monservicesecurise-ressources.cellar-c2.services.clever-cloud.com',
          'https://ressources-mac.cellar-c2.services.clever-cloud.com',
          environnement.urlCellar.ressourcesCyber(),
        ],
        scriptSrc: [
          "'self'",
          'https://stats.beta.gouv.fr',
          'https://browser.sentry-cdn.com',
          'https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com',
        ],
        styleSrc: ["'self'", 'https://lab-anssi-ui-kit-prod-s3-assets.cellar-c2.services.clever-cloud.com'],
        'upgrade-insecure-requests': environnement.nodeEnv() === 'developpement' ? null : [],
      },
    },
  });

export const empêcheLaMiseEnCache = (réponse: ServerResponse) => {
  réponse.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  réponse.setHeader('Pragma', 'no-cache');
  réponse.setHeader('Expires', '0');
  réponse.setHeader('Surrogate-Control', 'no-store');
};

export const estRessourceStatique = (chemin: string) =>
  /^\/(?:assets|scripts|_app)(?:\/|$)/u.test(chemin) || chemin === '/favicon.ico';

export const prépareEntêtesStatiques = (chemin: string, requête: IncomingMessage, réponse: ServerResponse) => {
  if (/^\/assets(?:\/|$)/u.test(chemin)) {
    réponse.setHeader('Access-Control-Allow-Origin', '*');
    if (requête.method === 'OPTIONS') {
      réponse.setHeader('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE');
      réponse.setHeader('Vary', 'Access-Control-Request-Headers');
      const demandés = requête.headers['access-control-request-headers'];
      if (demandés) réponse.setHeader('Access-Control-Allow-Headers', demandés);
      réponse.statusCode = 204;
      réponse.end();
      return;
    }
  }

  onHeaders(réponse, function () {
    if ([200, 206, 304].includes(this.statusCode)) {
      this.setHeader('Cache-Control', process.env.CACHE_CONTROL_FICHIERS_STATIQUES || 'no-store');
      if (!chemin.startsWith('/_app/')) this.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    }
  });
};
