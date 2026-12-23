/* eslint-disable no-console */
// Serveur entièrement en mémoire pour les tests d'accessibilité : aucune base de données ni service externe
// (Grist, Crisp, Brevo…). Seuls le site Svelte construit, l'enrichissement Svelte et les middlewares sont réels,
// pour analyser des pages au plus près de la production.
//
// À lancer depuis la racine du dépôt, comme le vrai serveur : le fournisseur de chemins réel résout le site
// Svelte depuis `process.cwd()`.
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import JSZip from 'jszip';

import { RésultatTestExposition } from '@metier/mini-tests/exposition/resultatTestExposition.js';
import { RésultatTestHameçonnage } from '@metier/mini-tests/hameconnage/resultatTestHameconnage.js';
import { GenerateurAleatoireCodeSessionDeGroupe } from '@metier/mini-tests/maturite-cyber/generateurCodeSessionDeGroupe.js';
import { RésultatTestRéflexesCyber } from '@metier/mini-tests/reflexes-cyber/resultatTestReflexesCyber.js';
import { RésultatTestVraiFaux } from '@metier/mini-tests/vrai-faux/resultatTestVraiFaux.js';
import { adaptateurJWT } from '@api/adaptateurJWT.js';
import type { ConfigurationServeur } from '@api/configurationServeur.js';
import { fournisseurChemin } from '@api/fournisseurChemin.js';
import { fabriqueMiddleware } from '@api/middlewares/middleware.js';
import { creeServeur } from '@api/msc/index.js';
import { adaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { fabriqueAdaptateurRenduPage } from '@infra/enrichissement/adaptateurRenduPage.js';
import { EntrepôtQuestionVraieFausseStatique } from '@infra/entrepotQuestionVraieFausseStatique.js';
import { EntrepôtItemsCyberStatique } from '@infra/items-cyber/entrepotItemsCyberStatique.js';
import { rapporteurConsole } from '@infra/rapporteurConsole.js';

import { adaptateurOIDCTestsAccessibilite } from './adaptateurOIDCTestsAccessibilite.js';

// Les objets de test (`back/tests`) résolvent leurs fichiers depuis `back/` dès leur import :
// on les charge depuis ce dossier, puis on revient à la racine pour servir le site.
const racineDuDepot = process.cwd();
process.chdir('back');
const { configurationDeTestDuServeur } = await import('../tests/api/fauxObjets.js');
const { EntrepôtArticleMémoire } = await import('../tests/persistance/entrepotArticleMemoire.js');
const { EntrepotFinancementMemoire } = await import('../tests/persistance/entrepotFinancementMemoire.js');
const { EntrepotExigenceMemoire } = await import('../tests/persistance/entrepotExigenceMemoire.js');
const { EntrepotGuideMemoire } = await import('../tests/persistance/entrepotGuideMemoire.js');
const { EntrepotGuideTravailMemoire } = await import('../tests/persistance/entrepotGuideTravailMemoire.js');
const { EntrepotMesureMemoire } = await import('../tests/persistance/entrepotMesureMemoire.js');
const { EntrepôtModuleMémoire } = await import('../tests/persistance/entrepotModuleMemoire.js');
const { ResultatTestMaturiteCreateur } =
  await import('../tests/metier/mini-tests/maturite-cyber/ResultatTestMaturiteCreateur.js');
const { donneesTestsAccessibilite } = await import('./donneesTestsAccessibilite.js');
process.chdir(racineDuDepot);

const entrepotGuide = new EntrepotGuideMemoire();
const entrepotGuideTravail = new EntrepotGuideTravailMemoire();
const entrepotFinancement = new EntrepotFinancementMemoire();
const entrepôtArticle = new EntrepôtArticleMémoire();
const entrepôtModule = new EntrepôtModuleMémoire();
const entrepotMesure = new EntrepotMesureMemoire();
const entrepotExigence = new EntrepotExigenceMemoire();
const entrepôtItemsCyber = new EntrepôtItemsCyberStatique();

for (const guide of donneesTestsAccessibilite.guides) await entrepotGuide.ajoute(guide);
for (const guide of donneesTestsAccessibilite.guidesDeTravail) await entrepotGuideTravail.ajoute(guide);
for (const financement of donneesTestsAccessibilite.financements) await entrepotFinancement.ajoute(financement);
for (const exigence of donneesTestsAccessibilite.exigencesNis2) await entrepotExigence.ajoute(exigence);
for (const article of donneesTestsAccessibilite.articles) await entrepôtArticle.ajoute(article);
entrepôtArticle.kitRelais = async () => donneesTestsAccessibilite.kitRelais;
for (const module of donneesTestsAccessibilite.modulesDuParcours) {
  await entrepôtModule.ajoute(module);
  for (const mesure of module.mesures) await entrepotMesure.ajoute(mesure);
}

const {
  entrepôtContact,
  entrepotUtilisateur,
  entrepotFavori,
  entrepôtRésultatTestMaturité,
  entrepôtRésultatTestVraiFaux,
  entrepôtRésultatTestExposition,
  entrepôtRésultatTestHameçonnage,
  entrepôtRésultatTestRéflexesCyber,
} = configurationDeTestDuServeur;
const { utilisateurConnecte, utilisateurParcoursAllégé } = donneesTestsAccessibilite;
for (const utilisateur of [
  utilisateurConnecte,
  donneesTestsAccessibilite.utilisateurAvecFavoris,
  utilisateurParcoursAllégé,
  donneesTestsAccessibilite.utilisateurParcoursComplet,
  donneesTestsAccessibilite.utilisateurPriseEnCompte,
]) {
  await entrepotUtilisateur.ajoute(utilisateur);
}
// Sans résultat de test, la page « Ma maturité » redirige vers le test.
for (const utilisateur of [utilisateurConnecte, utilisateurParcoursAllégé]) {
  await new ResultatTestMaturiteCreateur()
    .deNiveau('intermediaire')
    .pour(utilisateur)
    .dansEntrepot(entrepôtRésultatTestMaturité)
    .cree();
}
await entrepôtRésultatTestVraiFaux.ajoute(
  new RésultatTestVraiFaux({ utilisateur: utilisateurParcoursAllégé, score: '3' })
);
await entrepôtRésultatTestExposition.ajoute(new RésultatTestExposition({ utilisateur: utilisateurParcoursAllégé }));
await entrepôtRésultatTestHameçonnage.ajoute(
  new RésultatTestHameçonnage({ utilisateur: utilisateurParcoursAllégé, score: '3' })
);
await entrepôtRésultatTestRéflexesCyber.ajoute(
  new RésultatTestRéflexesCyber({ utilisateur: utilisateurParcoursAllégé, score: '3' })
);
for (const guide of donneesTestsAccessibilite.guides) {
  // Côté front, un guide en favori est identifié par son chemin.
  await entrepotFavori.ajoute({ utilisateur: utilisateurParcoursAllégé, idItemCyber: `/guides/${guide.id}` });
}

// Le kit de la campagne de sensibilisation vient du Cellar : on en sert une version réduite, avec un vrai PDF par
// affiche, pour que l'aperçu personnalisé avec un logo puisse être généré.
const pdfDAffiche = await readFile('back/tests/ressources/snapshot-attestation-cyberdepart.pdf');
const kitDeSensibilisation = new JSZip();
for (const affiche of ['01_mots_de_passe', '02_hameconnage']) {
  kitDeSensibilisation.file(`${affiche}_logo.pdf`, pdfDAffiche);
  kitDeSensibilisation.file(`${affiche}_sans_logo.pdf`, pdfDAffiche);
}
const archiveDuKit = await kitDeSensibilisation.generateAsync({ type: 'nodebuffer' });
const cellar: ConfigurationServeur['cellar'] = {
  ...configurationDeTestDuServeur.cellar,
  getStream: async () => ({
    flux: Readable.from(archiveDuKit),
    typeDeContenu: 'application/zip',
    tailleDuContenu: archiveDuKit.length,
  }),
};

// Le faux service de recherche d'entreprise renvoie une organisation sans nom, refusée par les formulaires.
const { adaptateurRechercheEntreprise: rechercheEntrepriseDeTest } = configurationDeTestDuServeur;
const avecUnNom = <T extends { nom: string }>(organisation: T): T => ({ ...organisation, nom: 'Boulangerie Martin' });
const adaptateurRechercheEntreprise: ConfigurationServeur['adaptateurRechercheEntreprise'] = {
  ...rechercheEntrepriseDeTest,
  rechercheOrganisation: async (siret, departement) => {
    const organisation = await rechercheEntrepriseDeTest.rechercheOrganisation(siret, departement);
    return organisation && avecUnNom(organisation);
  },
  rechercheOrganisations: async (recherche, departement) =>
    (await rechercheEntrepriseDeTest.rechercheOrganisations(recherche, departement)).map(avecUnNom),
};

const adaptateurRenduPage = await fabriqueAdaptateurRenduPage({
  adaptateurEnvironnement,
  fournisseurChemin,
  entrepotGuide,
  entrepotExigence,
  entrepotFinancement,
  entrepôtArticle,
  entrepôtContact,
  entrepôtItemsCyber,
});

const jwt = adaptateurJWT(adaptateurEnvironnement);

const configuration: ConfigurationServeur = {
  ...configurationDeTestDuServeur,
  adaptateurEnvironnement,
  adaptateurJWT: jwt,
  adaptateurOIDC: adaptateurOIDCTestsAccessibilite,
  rapporteur: rapporteurConsole,
  fournisseurChemin,
  pages: adaptateurRenduPage.pages,
  middleware: fabriqueMiddleware({
    rapporteur: rapporteurConsole,
    adaptateurJWT: jwt,
    adaptateurEnvironnement,
    adaptateurRenduPage,
  }),
  entrepotGuide,
  entrepotGuideTravail,
  entrepotFinancement,
  entrepotExigence,
  // Le faux générateur des tests renvoie un code trop court pour qu'un participant puisse rejoindre la session.
  generateurCodeSessionDeGroupe: new GenerateurAleatoireCodeSessionDeGroupe(
    configurationDeTestDuServeur.entrepotSessionDeGroupe
  ),
  adaptateurRechercheEntreprise,
  entrepôtQuestionVraieFausse: new EntrepôtQuestionVraieFausseStatique(),
  cellar,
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
