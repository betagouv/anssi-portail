import { Router } from 'express';

import { ConfigurationServeur } from '../configurationServeur.js';
import { filetRouteAsynchrone } from '../middlewares/middleware.js';
import { destinationAprèsConnexion } from '../routesPagesConnectees.js';
import { corpsVide, valideCorpsRequete } from '../zod.js';

const DEUX_MINUTES = Temporal.Duration.from({ minutes: 2 });

const ressourceConnexionOIDC = ({ adaptateurOIDC }: ConfigurationServeur) => {
  const routeur = Router();
  routeur.get(
    '/',
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (requete, reponse) => {
      const { url, state, nonce } = await adaptateurOIDC.genereDemandeAutorisation();
      const urlRedirection = destinationAprèsConnexion(requete.query.urlRedirection);
      // Une destination trop longue ne doit pas empêcher le navigateur de conserver le nonce et le state.
      const infos = { state, nonce, urlRedirection };
      if (encodeURIComponent(JSON.stringify(infos)).length > 4000) infos.urlRedirection = undefined;
      reponse.cookie('AgentConnectInfo', infos, {
        httpOnly: true,
        secure: true,
        maxAge: DEUX_MINUTES.total('milliseconds'),
        sameSite: 'none',
      });

      reponse.redirect(url);
    })
  );
  return routeur;
};

export { ressourceConnexionOIDC };
