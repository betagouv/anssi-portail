/* eslint-disable no-console */
// Serveur entièrement en mémoire pour les tests d'accessibilité : aucune base de données ni service externe
// (Grist, Crisp, Brevo…) avec le rendu SvelteKit et les middlewares du portail.
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { ResultatTestMaturiteCreateur } from '#tests/support/metier/mini-tests/maturite-cyber/ResultatTestMaturiteCreateur';
import { EntrepôtArticleMémoire } from '#tests/support/persistance/entrepotArticleMemoire';
import { EntrepotExigenceMemoire } from '#tests/support/persistance/entrepotExigenceMemoire';
import { EntrepotFinancementMemoire } from '#tests/support/persistance/entrepotFinancementMemoire';
import { EntrepotGuideMemoire } from '#tests/support/persistance/entrepotGuideMemoire';
import { EntrepotGuideTravailMemoire } from '#tests/support/persistance/entrepotGuideTravailMemoire';
import { EntrepotMesureMemoire } from '#tests/support/persistance/entrepotMesureMemoire';
import { EntrepôtModuleMémoire } from '#tests/support/persistance/entrepotModuleMemoire';
import JSZip from 'jszip';

import { RésultatTestExposition } from '@metier/mini-tests/exposition/resultatTestExposition.js';
import { RésultatTestHameçonnage } from '@metier/mini-tests/hameconnage/resultatTestHameconnage.js';
import { GenerateurAleatoireCodeSessionDeGroupe } from '@metier/mini-tests/maturite-cyber/generateurCodeSessionDeGroupe.js';
import { RésultatTestRéflexesCyber } from '@metier/mini-tests/reflexes-cyber/resultatTestReflexesCyber.js';
import { RésultatTestVraiFaux } from '@metier/mini-tests/vrai-faux/resultatTestVraiFaux.js';
import { creeServeur } from '@http/serveur.js';
import { adaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { adaptateurJWT } from '@infra/adaptateurJWT.js';
import { EntrepôtQuestionVraieFausseStatique } from '@infra/entrepotQuestionVraieFausseStatique.js';
import { fournisseurChemin } from '@infra/fournisseurChemin.js';
import { rapporteurConsole } from '@infra/rapporteurConsole.js';

import { fabriqueAttributionParcours } from '../src/server/application/navigation/attributionParcours.js';
import type { ConfigurationServeur } from '../src/server/configurationServeur.js';
import { adaptateurOIDCTestsAccessibilite } from './adaptateurOIDCTestsAccessibilite.js';
import { donneesTestsAccessibilite } from './donneesTestsAccessibilite.js';

const entrepotGuide = new EntrepotGuideMemoire();
const entrepotGuideTravail = new EntrepotGuideTravailMemoire();
const entrepotFinancement = new EntrepotFinancementMemoire();
const entrepôtArticle = new EntrepôtArticleMémoire();
const entrepôtModule = new EntrepôtModuleMémoire();
const entrepotMesure = new EntrepotMesureMemoire();
const entrepotExigence = new EntrepotExigenceMemoire();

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
  entrepotUtilisateur,
  entrepotFavori,
  entrepôtRésultatTestMaturité,
  entrepôtRésultatTestVraiFaux,
  entrepôtRésultatTestExposition,
  entrepôtRésultatTestHameçonnage,
  entrepôtRésultatTestRéflexesCyber,
} = configurationDeTestDuServeur;
const { utilisateurConnecte, utilisateurDuCatalogue, utilisateurParcoursAllégé } = donneesTestsAccessibilite;
for (const utilisateur of [
  utilisateurConnecte,
  donneesTestsAccessibilite.utilisateurAvecFavoris,
  utilisateurDuCatalogue,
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
const pdfDAffiche = await readFile(
  new URL('../tests/server/infra/snapshot-attestation-cyberdepart.pdf', import.meta.url)
);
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

const attribueParcours = fabriqueAttributionParcours(configurationDeTestDuServeur);
const jwt = adaptateurJWT(adaptateurEnvironnement);

const configuration: ConfigurationServeur = {
  ...configurationDeTestDuServeur,
  gestionnairesRequêtesComplémentaires: {
    ...configurationDeTestDuServeur.gestionnairesRequêtesComplémentaires,
    attributionParcours: (parcours) => async (url, utilisateur) => {
      if (utilisateur.email === utilisateurDuCatalogue.email) await attribueParcours(parcours)(url, utilisateur);
    },
  },
  adaptateurEnvironnement,
  adaptateurJWT: jwt,
  adaptateurOIDC: adaptateurOIDCTestsAccessibilite,
  rapporteur: rapporteurConsole,
  fournisseurChemin,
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
    // Les navigateurs des tests chargent tous les assets depuis la même adresse IP.
    maxRequetesParMinutes: 100_000,
    maxRequetesParMinuteAPI: 10_000,
    maxRequetesParMinuteRetoursUtilisateurs: 10_000,
    ipAutorisees: false,
  },
};

const port = Number(process.env.PORT);
creeServeur(configuration).listen(port, () => console.log(`Serveur d'accessibilité en mémoire sur le port ${port}`));
