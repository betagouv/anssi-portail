import { Express } from 'express';

import { ConfigurationServeur } from '../../configurationServeur.js';
import { ressourcePagesJekyll } from '../../ressourcePagesJekyll.js';
import { enregistreRouteDansExpress } from '../enregistreRoutes.js';

const routesStatiquesIndexables = [
  'catalogue',
  'test-maturite',
  'niveaux-maturite',
  'a-propos',
  'mentions-legales',
  'confidentialite',
  'cgu',
  'accessibilite',
  'securite',
  'statistiques',
  'inscription',
  'cyberdepart/diagnostic-gratuit',
  'session-groupe',
  'prestataires-labellises',
  'contacts',
  'nis2',
  'collectivites',
  'associations',
  'entreprises',
  'abonnement-infolettre',
  'faire-le-test',
  'vrai-faux',
  'reflexes-cyber-en-ligne',
  'exposition',
  'conseils-cyber',
  'kit-relais',
  'parcours-securisation',
  'parcours-cyberdepart',
  'parcours-securisation-complet',
  'simulateur-nis2',
  'integrer-webc',
  'hameconnage',
  'observatoire',
];

const routesStatiquesHorsSitemap = [
  'apres-authentification',
  'creation-compte',
  'resultats-session-groupe',
  'sante',
  'confirmation-abonnement-infolettre',
  'vrai-faux/quiz',
  'reflexes-cyber-en-ligne/parcours',
  'hameconnage/test',
];

export const pagesIndexables = ['', 'financements', ...routesStatiquesIndexables];

export const enregistreLesRoutesStatiques = (app: Express, configurationServeur: ConfigurationServeur) => {
  const enregistreRoute = enregistreRouteDansExpress(app);

  [...routesStatiquesIndexables, ...routesStatiquesHorsSitemap].forEach((page) =>
    enregistreRoute(`/${page}`, ressourcePagesJekyll(configurationServeur, page))
  );
};
