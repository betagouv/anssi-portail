import compression from 'compression';
import express, { json } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

import { ConfigurationServeur } from '../configurationServeur.js';
import { ressourceDocumentGuide } from '../guides/ressourceDocumentGuide.js';
import { ressourceDocumentRessource } from '../ressourceDocumentRessource.js';
import { ressourceFichierTexte } from '../ressourceFichierTexte.js';
import { ressourcePageAccueil } from '../ressourcePageAccueil.js';
import { ressourcePageContact } from '../ressourcePageContact.js';
import { ressourcePageItemCyber } from '../ressourcePageItemCyber.js';
import { ressourcePages } from '../ressourcePages.js';
import { ressourcePagesConnectees } from '../ressourcePagesConnectees.js';
import { ressourceSitemapXml } from '../ressourceSitemapXml.js';
import { enregistreRouteDansExpress } from './enregistreRoutes.js';
import { configureLesCookies } from './middlewares/cookies.js';
import { configureLaGestionDErreur } from './middlewares/gestionDErreurs.js';
import { configureLeRateLimit } from './middlewares/rateLimit.js';
import { enregistreLesRoutesAPI } from './routes/API/index.js';
import { enregistreLAuthentification } from './routes/authentification.js';
import { enregistreLesFichiersStatiques } from './routes/fichiersStatiques.js';
import { enregistreLesFinancements } from './routes/financements.js';
import { enregistreLesPages } from './routes/pages.js';
import { enregistreLesRedirections } from './routes/redirections.js';
import { enregistreLesVisas } from './routes/visas.js';

const creeServeur = (configurationServeur: ConfigurationServeur) => {
  const app = express();

  const { fournisseurChemin, gestionnairesRequêtesComplémentaires } = configurationServeur;
  const { attributionParcours, attributionParcoursMesure, publieMesureConsultée } =
    gestionnairesRequêtesComplémentaires;

  app.use(compression());
  app.use(json());

  const { middleware } = configurationServeur;
  app.use(middleware.ajouteMethodeRendu);
  app.use(middleware.positionneLesCsp());
  app.use(middleware.interdisLaMiseEnCache);

  configureLeRateLimit(app, configurationServeur);
  configureLesCookies(app, configurationServeur);

  enregistreLesRedirections(app);
  enregistreLAuthentification(app, configurationServeur);
  enregistreLesFichiersStatiques(app, fournisseurChemin);
  app.use(middleware.verifieModeMaintenance); // doit être après les fichiers statiques
  enregistreLesRoutesAPI(app, configurationServeur);

  const enregistreRoute = enregistreRouteDansExpress(app);

  enregistreRoute('/', ressourcePageAccueil(configurationServeur));
  enregistreLesPages(app, configurationServeur);
  enregistreLesVisas(app, configurationServeur);
  enregistreLesFinancements(app);

  enregistreRoute('/favoris-partages/:id', ressourcePages('/favoris-partages'));

  enregistreRoute('/guides/:slug', ressourcePages('/guides'));

  enregistreRoute('/conseils-cyber/:slug', ressourcePages('/conseils-cyber'));

  enregistreRoute(`/services`, ressourcePageItemCyber(['service'], configurationServeur));

  enregistreRoute(`/ressources`, ressourcePageItemCyber(['outil', 'contenu'], configurationServeur));

  enregistreRoute(`/contacts`, ressourcePageContact());

  enregistreRoute('/documents-guides', ressourceDocumentGuide(configurationServeur));
  enregistreRoute('/documents-ressources', ressourceDocumentRessource(configurationServeur));

  enregistreRoute('/module-cyberdepart', (_, reponse) => reponse.redirect(HttpStatusCode.SeeOther, '/modules/1'));
  enregistreRoute(
    '/modules/1',
    ressourcePagesConnectees(configurationServeur, '/module-cyberdepart', [attributionParcours('allégé')])
  );
  enregistreRoute(
    '/modules/:id',
    ressourcePagesConnectees(configurationServeur, '/modules', [attributionParcours('complet')])
  );
  enregistreRoute(
    '/parcours-complet',
    ressourcePagesConnectees(configurationServeur, '/parcours-complet', [attributionParcours('complet')])
  );
  enregistreRoute(
    '/mesures/:id',
    ressourcePagesConnectees(configurationServeur, '/mesures', [publieMesureConsultée, attributionParcoursMesure])
  );

  enregistreRoute('/robots.txt', ressourceFichierTexte(fournisseurChemin.front.robotsTxt()));
  enregistreRoute('/llms.txt', ressourceFichierTexte(fournisseurChemin.front.llmsTxt()));
  enregistreRoute('/sitemap.xml', ressourceSitemapXml(configurationServeur));

  // À laisser à la fin de la fonction
  configureLaGestionDErreur(app, configurationServeur);

  return app;
};
export { creeServeur };
