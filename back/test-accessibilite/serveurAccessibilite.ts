/* eslint-disable no-console */
// Serveur entièrement en mémoire pour les tests d'accessibilité : aucune base de données ni service externe
// (Grist, Crisp, Brevo…). Seuls le site Jekyll construit, l'enrichissement Svelte et les middlewares sont réels,
// pour analyser des pages au plus près de la production.
//
// À lancer depuis la racine du dépôt, comme le vrai serveur : le fournisseur de chemins réel résout le site
// Jekyll depuis `process.cwd()`.
import { adaptateurJWT } from '@api/adaptateurJWT.js';
import type { ConfigurationServeur } from '@api/configurationServeur.js';
import { fournisseurChemin } from '@api/fournisseurChemin.js';
import { fabriqueMiddleware } from '@api/middlewares/middleware.js';
import { creeServeur } from '@api/msc/index.js';
import { adaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { fabriqueAdaptateurEnrichissement } from '@infra/enrichissement/adaptateurEnrichissement.js';
import { rapporteurConsole } from '@infra/rapporteurConsole.js';

import { adaptateurOIDCTestsAccessibilite } from './adaptateurOIDCTestsAccessibilite.js';

// Les objets de test (`back/tests`) résolvent leurs fichiers depuis `back/` dès leur import :
// on les charge depuis ce dossier, puis on revient à la racine pour servir le site.
const racineDuDepot = process.cwd();
process.chdir('back');
const { configurationDeTestDuServeur } = await import('../tests/api/fauxObjets.js');
const { EntrepôtArticleMémoire } = await import('../tests/persistance/entrepotArticleMemoire.js');
const { EntrepotFinancementMemoire } = await import('../tests/persistance/entrepotFinancementMemoire.js');
const { EntrepotGuideMemoire } = await import('../tests/persistance/entrepotGuideMemoire.js');
const { EntrepotMesureMemoire } = await import('../tests/persistance/entrepotMesureMemoire.js');
const { EntrepôtModuleMémoire } = await import('../tests/persistance/entrepotModuleMemoire.js');
const { ResultatTestMaturiteCreateur } =
  await import('../tests/metier/mini-tests/maturite-cyber/ResultatTestMaturiteCreateur.js');
const { donneesTestsAccessibilite } = await import('./donneesTestsAccessibilite.js');
process.chdir(racineDuDepot);

const entrepotGuide = new EntrepotGuideMemoire();
const entrepotFinancement = new EntrepotFinancementMemoire();
const entrepôtArticle = new EntrepôtArticleMémoire();
const entrepôtModule = new EntrepôtModuleMémoire();
const entrepotMesure = new EntrepotMesureMemoire();

for (const guide of donneesTestsAccessibilite.guides) await entrepotGuide.ajoute(guide);
for (const financement of donneesTestsAccessibilite.financements) await entrepotFinancement.ajoute(financement);
for (const article of donneesTestsAccessibilite.articles) await entrepôtArticle.ajoute(article);
entrepôtArticle.kitRelais = async () => donneesTestsAccessibilite.kitRelais;
for (const module of donneesTestsAccessibilite.modulesDuParcours) {
  await entrepôtModule.ajoute(module);
  for (const mesure of module.mesures) await entrepotMesure.ajoute(mesure);
}

const { entrepotExigence, entrepôtContact, entrepotUtilisateur, entrepôtRésultatTestMaturité } =
  configurationDeTestDuServeur;
const { utilisateurConnecte, utilisateurAvecFavoris } = donneesTestsAccessibilite;
await entrepotUtilisateur.ajoute(utilisateurConnecte);
await entrepotUtilisateur.ajoute(utilisateurAvecFavoris);

await new ResultatTestMaturiteCreateur()
  .deNiveau('intermediaire')
  .pour(utilisateurConnecte)
  .dansEntrepot(entrepôtRésultatTestMaturité)
  .cree();

const adaptateurEnrichissement = await fabriqueAdaptateurEnrichissement(
  adaptateurEnvironnement,
  fournisseurChemin,
  entrepotGuide,
  entrepotExigence,
  entrepotFinancement,
  entrepôtArticle,
  entrepôtContact,
  rapporteurConsole
);

const jwt = adaptateurJWT(adaptateurEnvironnement);

const configuration: ConfigurationServeur = {
  ...configurationDeTestDuServeur,
  adaptateurEnvironnement,
  adaptateurJWT: jwt,
  adaptateurOIDC: adaptateurOIDCTestsAccessibilite,
  rapporteur: rapporteurConsole,
  fournisseurChemin,
  middleware: fabriqueMiddleware({
    adaptateurJWT: jwt,
    fournisseurChemin,
    adaptateurEnvironnement,
    adaptateurEnrichissement,
  }),
  entrepotGuide,
  entrepotFinancement,
  entrepôtArticle,
  entrepôtModule,
  entrepotMesure,
  reseau: {
    // Les tests envoient `X-Forwarded-Proto: https` : le cookie de session, sécurisé comme en production,
    // peut ainsi être posé sur ce serveur HTTP.
    trustProxy: 1,
    maxRequetesParMinutes: 10_000,
    maxRequetesParMinuteAPI: 10_000,
    maxRequetesParMinuteRetoursUtilisateurs: 10_000,
    ipAutorisees: false,
  },
};

const port = Number(process.env.PORT);
creeServeur(configuration).listen(port, () => console.log(`Serveur d'accessibilité en mémoire sur le port ${port}`));
