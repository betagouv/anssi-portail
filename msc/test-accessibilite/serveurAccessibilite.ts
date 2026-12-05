/* eslint-disable no-console */
// Serveur entièrement en mémoire pour les tests d'accessibilité : aucune base de données ni service externe
// (Grist, Crisp, Brevo…) avec le rendu SvelteKit et les middlewares du portail.
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { EntrepôtArticleMémoire } from '#tests/support/persistance/entrepotArticleMemoire';
import { EntrepotFinancementMemoire } from '#tests/support/persistance/entrepotFinancementMemoire';
import { EntrepotGuideMemoire } from '#tests/support/persistance/entrepotGuideMemoire';

import { creeServeur } from '@http/serveur.js';
import { adaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { adaptateurJWT } from '@infra/adaptateurJWT.js';
import { fournisseurChemin } from '@infra/fournisseurChemin.js';
import { rapporteurConsole } from '@infra/rapporteurConsole.js';

import type { ConfigurationServeur } from '../src/server/configurationServeur.js';
import { donneesTestsAccessibilite } from './donneesTestsAccessibilite.js';

const entrepotGuide = new EntrepotGuideMemoire();
const entrepotFinancement = new EntrepotFinancementMemoire();
const entrepôtArticle = new EntrepôtArticleMémoire();

for (const guide of donneesTestsAccessibilite.guides) await entrepotGuide.ajoute(guide);
for (const financement of donneesTestsAccessibilite.financements) await entrepotFinancement.ajoute(financement);
for (const article of donneesTestsAccessibilite.articles) await entrepôtArticle.ajoute(article);

const jwt = adaptateurJWT(adaptateurEnvironnement);

const configuration: ConfigurationServeur = {
  ...configurationDeTestDuServeur,
  adaptateurEnvironnement,
  adaptateurJWT: jwt,
  rapporteur: rapporteurConsole,
  fournisseurChemin,
  entrepotGuide,
  entrepotFinancement,
  entrepôtArticle,
  reseau: {
    trustProxy: 0,
    maxRequetesParMinutes: 10_000,
    maxRequetesParMinuteAPI: 10_000,
    maxRequetesParMinuteRetoursUtilisateurs: 10_000,
    ipAutorisees: false,
  },
};

const port = Number(process.env.PORT);
creeServeur(configuration).listen(port, () => console.log(`Serveur d'accessibilité en mémoire sur le port ${port}`));
