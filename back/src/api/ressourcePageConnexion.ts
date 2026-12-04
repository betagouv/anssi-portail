import type { RequestHandler } from 'express';

import { estUrlRedirectionApresConnexionAutorisee } from './routesPagesConnectees.js';
import { detruisSession } from './session.js';

export const préparePageConnexion: RequestHandler = (requête, réponse, suite) => {
  const urlRedirection = requête.query.urlRedirection;
  if (
    urlRedirection !== undefined &&
    (typeof urlRedirection !== 'string' || !estUrlRedirectionApresConnexionAutorisee(urlRedirection))
  ) {
    réponse.redirect('/connexion');
    return;
  }

  detruisSession(requête, réponse);
  suite();
};
