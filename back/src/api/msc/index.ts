import compression from 'compression';
import express, { json } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ressourceÉvènements } from '@api/evenements/ressourceEvenements.js';

import { ConfigurationServeur } from '../configurationServeur.js';
import { ressourceDocumentGuide } from '../guides/ressourceDocumentGuide.js';
import { ressourceDocumentRessource } from '../ressourceDocumentRessource.js';
import { ressourceSitemapXml } from '../ressourceSitemapXml.js';
import { enregistreRouteDansExpress } from './enregistreRoutes.js';
import { configureLesCookies } from './middlewares/cookies.js';
import { configureLaGestionDErreur } from './middlewares/gestionDErreurs.js';
import { configureLeRateLimit } from './middlewares/rateLimit.js';
import { enregistreLesRoutesAPI } from './routes/API/index.js';
import { enregistreLesFichiersStatiques } from './routes/fichiersStatiques.js';
import { enregistreLesRedirections } from './routes/redirections.js';
import { pagesStatiquesDuSitemap } from './routes/statiques.js';
import {
  délégationSvelteKit,
  enregistreConnexionSvelteKit,
  enregistreLesAssetsKit,
  enregistreSvelteKit,
  estPostSvelteKit,
  estPutSvelteKit,
  pagesDuSitemapKit,
  rendUnePageDeStatut,
} from './routes/svelteKit.js';
import { enregistreLesVisas } from './routes/visas.js';

const creeServeur = (configurationServeur: ConfigurationServeur) => {
  const app = express();

  const { fournisseurChemin } = configurationServeur;

  app.use(compression());
  const parseLeJsonExpress = json();
  app.use((requête, réponse, suite) => {
    if (
      (requête.method === 'POST' && estPostSvelteKit(requête.path)) ||
      (requête.method === 'PUT' && estPutSvelteKit(requête.path))
    ) {
      return suite();
    }
    return parseLeJsonExpress(requête, réponse, suite);
  });

  const { middleware } = configurationServeur;
  app.use(middleware.positionneLesCsp());
  app.use(middleware.interdisLaMiseEnCache);

  configureLeRateLimit(app, configurationServeur);
  configureLesCookies(app, configurationServeur);

  enregistreLesRedirections(app);
  const délègue = délégationSvelteKit(configurationServeur);
  enregistreConnexionSvelteKit(app, délègue);
  enregistreLesFichiersStatiques(app, fournisseurChemin);
  enregistreLesAssetsKit(app);
  app.use((requête, réponse, suite) => {
    if (configurationServeur.adaptateurEnvironnement.maintenance.actif()) {
      return rendUnePageDeStatut(délègue, HttpStatusCode.ServiceUnavailable)(requête, réponse, suite);
    }
    suite();
  });
  enregistreSvelteKit(app, configurationServeur, délègue);
  enregistreLesRoutesAPI(app, configurationServeur);

  const enregistreRoute = enregistreRouteDansExpress(app);

  enregistreLesVisas(app, configurationServeur);

  enregistreRoute('/documents-guides', ressourceDocumentGuide(configurationServeur));
  enregistreRoute('/documents-ressources', ressourceDocumentRessource(configurationServeur));

  enregistreRoute('/evenements', ressourceÉvènements(configurationServeur));

  enregistreRoute('/module-cyberdepart', (_, reponse) => reponse.redirect(HttpStatusCode.SeeOther, '/modules/1'));

  enregistreRoute(
    '/sitemap.xml',
    ressourceSitemapXml(
      pagesDuSitemapKit.filter(({ url }) => pagesStatiquesDuSitemap.includes(url)),
      configurationServeur
    )
  );

  // À laisser à la fin de la fonction
  configureLaGestionDErreur(app, configurationServeur, rendUnePageDeStatut(délègue, HttpStatusCode.NotFound));

  return app;
};
export { creeServeur };
