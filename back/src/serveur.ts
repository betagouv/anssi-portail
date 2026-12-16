/* eslint-disable no-console */
import { CmsCrisp } from '@lab-anssi/lib';

import axios from '@anssi-portail/axios';

import { EntrepotGuide } from '@metier/entrepotGuide.js';
import { EntrepotGuideTravail } from '@metier/entrepotGuideTravail.js';
import { EntrepotMesure } from '@metier/entrepotMesure.js';
import { GenerateurAleatoireCodeSessionDeGroupe } from '@metier/mini-tests/maturite-cyber/generateurCodeSessionDeGroupe.js';
import { EntrepotExigence } from '@metier/nis2/entrepotExigence.js';
import { ServiceObservatoireAvecCache } from '@metier/serviceObservatoireAvecCache.js';
import { fabriqueServiceSanteGuides } from '@metier/serviceSanteGuides.js';
import { adaptateurJWT } from '@api/adaptateurJWT.js';
import { fournisseurChemin } from '@api/fournisseurChemin.js';
import { ServiceRécompensesCyberDépart } from '@api/mesures/ressourceRecompensesCyberDepart/serviceRecompensesCyberDepart.js';
import { fabriqueAttributionParcours } from '@api/middlewares/attributionParcours.js';
import { fabriqueAttributionParcoursMesure } from '@api/middlewares/attributionParcoursMesure.js';
import { fabriqueMiddleware } from '@api/middlewares/middleware.js';
import { fabriquePublieMesureConsultée } from '@api/middlewares/publieMesureConsultee.js';
import { creeServeur } from '@api/msc/index.js';
import { adaptateurOIDC } from '@api/oidc/adaptateurOIDC.js';
import { ServiceModèleInventaireDesComposantsObsolètes } from '@api/outils/modele-inventaire-composants-obsoletes/serviceModeleInventaireComposantsObsoletes.js';
import { ServiceModèleAnalyseDeConformité } from '@api/outils/modeleAnalyseDeConformite/serviceModeleAnalyseDeConformite.js';
import { ServiceModeleAnnuaireDeCrise } from '@api/outils/modeleAnnuaireDeCrise/serviceModeleAnnuaireDeCrise.js';
import { ServiceModèleCartographie } from '@api/outils/modeleCartographie/serviceModeleCartographie.js';
import { ServiceModèleListeDActivités } from '@api/outils/modeleListeDActivites/serviceModeleListeDActivites.js';
import { ServiceModèleListeDesInterconnexions } from '@api/outils/modeleListeInterconnexions/serviceModeleListeInterconnexions.js';
import { ServiceModèleListeDesPrestatairesEtFournisseurs } from '@api/outils/modeleListePrestatairesEtFournisseurs/serviceModeleListePrestatairesEtFournisseurs.js';
import { ServiceModèleModificationMotsDePasse } from '@api/outils/modeleModificationMotsDePasse/serviceModeleModificationMotsDePasse.js';
import { ServiceModèleRACI } from '@api/outils/modeleRaci/serviceModeleRaci.js';
import { ServiceModèleRevueComptesUtilisateurs } from '@api/outils/modeleRevueComptesUtilisateurs/serviceModeleRevueComptesUtilisateurs.js';
import { ServiceModèleRevueDroitsDAccès } from '@api/outils/modeleRevueDroitsDAcces/serviceModeleRevueDroitsDAcces.js';
import { BusEvenements } from '@bus/busEvenements.js';
import { cableTousLesAbonnes } from '@bus/cablage.js';
import { adaptateurCellar } from '@infra/adaptateurCellar.js';
import { fabriqueAdaptateurChiffrement } from '@infra/adaptateurChiffrement.js';
import { adaptateurCompression } from '@infra/adaptateurCompression.js';
import { fabriqueAdaptateurEmail } from '@infra/adaptateurEmailBrevo.js';
import { adaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { fabriqueAdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurHorloge } from '@infra/adaptateurHorloge.js';
import { fabriqueAdaptateurJournal } from '@infra/adaptateurJournal.js';
import { fabriqueAdaptateurMonAideCyber } from '@infra/adaptateurMonAideCyber.js';
import { fabriqueAdaptateurProfilAnssi } from '@infra/adaptateurProfilAnssi.js';
import { AdaptateurRechercheEntrepriseGouv } from '@infra/adaptateurRechercheEntrepriseGouv.js';
import { AdaptateurStatistiqueMiniTestsMémoire } from '@infra/adaptateurStatistiqueMiniTestsMemoire.js';
import { AdaptateurStatistiqueMiniTestsPostgres } from '@infra/adaptateurStatistiqueMiniTestsPostgres.js';
import { AdaptateurStatistiqueParcoursMémoire } from '@infra/adaptateurStatistiqueParcoursMemoire.js';
import { AdaptateurStatistiqueParcoursPostgres } from '@infra/adaptateurStatistiqueParcoursPostgres.js';
import { EntrepôtArticleCrisp } from '@infra/blog/entrepotArticleCrisp.js';
import { fabriqueAdaptateurEnrichissement } from '@infra/enrichissement/adaptateurEnrichissement.js';
import { EntrepôtContactStatique } from '@infra/entrepotContactStatique.js';
import { EntrepotFavoriPostgres } from '@infra/entrepotFavoriPostgres.js';
import { EntrepotFinancementGrist } from '@infra/entrepotFinancementGrist.js';
import { EntrepotGuideGrist } from '@infra/entrepotGuideGrist.js';
import { EntrepotGuideTravailGrist } from '@infra/entrepotGuideTravailGrist.js';
import { EntrepotMesurePostgres } from '@infra/entrepotMesurePostgres.js';
import { EntrepôtModulePostgres } from '@infra/entrepotModulePostgres.js';
import { EntrepotPriseEnComptePostgres } from '@infra/entrepotPriseEnComptePostgres.js';
import { EntrepôtQuestionVraieFausseStatique } from '@infra/entrepotQuestionVraieFausseStatique.js';
import { EntrepotReactionMiniTestPostgres } from '@infra/entrepotReactionMiniTestPostgres.js';
import { EntrepôtRésultatTestExpositionPostgres } from '@infra/entrepotResultatTest/entrepotResultatTestExpositionPostgres.js';
import { EntrepôtRésultatTestHameçonnagePostgres } from '@infra/entrepotResultatTest/entrepotResultatTestHameconnagePostgres.js';
import { EntrepôtRésultatTestMaturitéPostgres } from '@infra/entrepotResultatTest/entrepotResultatTestMaturitePostgres.js';
import { EntrepôtRésultatTestRéflexesCyberPostgres } from '@infra/entrepotResultatTest/entrepotResultatTestReflexesCyberPostgres.js';
import { EntrepôtRésultatTestVraiFauxPostgres } from '@infra/entrepotResultatTest/entrepotResultatTestVraiFauxPostgres.js';
import { EntrepotSecretHachagePostgres } from '@infra/entrepotSecretHachagePostgres.js';
import { EntrepotSessionDeGroupePostgres } from '@infra/entrepotSessionDeGroupePostgres.js';
import { EntrepotUtilisateurMPAPostgres } from '@infra/entrepotUtilisateurMPAPostgres.js';
import { GenerateurImageAvif } from '@infra/generateurImage.js';
import { EntrepôtItemsCyberStatique } from '@infra/items-cyber/entrepotItemsCyberStatique.js';
import { messagerieMattermost } from '@infra/messagerieMattermost.js';
import { EntrepotExigenceGrist } from '@infra/nis2/entrepotExigenceGrist.js';
import { AdaptateurObservatoireMenaceCyber } from '@infra/observatoireDesDonnees/adaptateurObservatoireMenaceCyberMemoire.js';
import { fabriqueAdaptateurObservatoireMAC } from '@infra/observatoireDesDonnees/fabriqueAdaptateurObservatoireMAC.js';
import { fabriqueAdaptateurObservatoireMSC } from '@infra/observatoireDesDonnees/fabriqueAdaptateurObservatoireMSC.js';
import { fabriqueAdaptateurObservatoireMSS } from '@infra/observatoireDesDonnees/fabriqueAdaptateurObservatoireMSS.js';
import { rapporteurConsole } from '@infra/rapporteurConsole.js';
import { controleurErreursSentry, initialiseSentry, rapporteurSentry } from '@infra/sentry.js';
import { fabriqueServiceVerificationCoherenceSecretsHachage } from '@infra/serviceVerificationCoherenceSecretsHachage.js';

const sentryConfiguré = Boolean(adaptateurEnvironnement.sentry.dsn());
if (sentryConfiguré) initialiseSentry(adaptateurEnvironnement);

const rapporteur = sentryConfiguré ? rapporteurSentry : rapporteurConsole;
const adaptateurEmail = fabriqueAdaptateurEmail(adaptateurEnvironnement, adaptateurHorloge, rapporteur);
const adaptateurChiffrement = fabriqueAdaptateurChiffrement(adaptateurEnvironnement);
const adaptateurJournal = fabriqueAdaptateurJournal(adaptateurEnvironnement);
const adaptateurProfilAnssi = fabriqueAdaptateurProfilAnssi(rapporteur);
const adaptateurMonAideCyber = fabriqueAdaptateurMonAideCyber(adaptateurEnvironnement);
const adaptateurHachage = fabriqueAdaptateurHachage({
  adaptateurEnvironnement,
});

const adaptateurStatistiqueMiniTests = adaptateurEnvironnement.journal.baseDeDonnéesActive()
  ? new AdaptateurStatistiqueMiniTestsPostgres()
  : new AdaptateurStatistiqueMiniTestsMémoire();

const adaptateurStatistiqueParcours = adaptateurEnvironnement.journal.baseDeDonnéesActive()
  ? new AdaptateurStatistiqueParcoursPostgres()
  : new AdaptateurStatistiqueParcoursMémoire();

const adaptateurObservatoireMSS = fabriqueAdaptateurObservatoireMSS(adaptateurEnvironnement);
const adaptateurObservatoireMSC = fabriqueAdaptateurObservatoireMSC(adaptateurEnvironnement);
const adaptateurObservatoireMAC = fabriqueAdaptateurObservatoireMAC(adaptateurEnvironnement);

const entrepotFavori = new EntrepotFavoriPostgres({ adaptateurHachage });
const entrepotFinancement = new EntrepotFinancementGrist({
  clientHttp: axios,
  adaptateurEnvironnement,
});
const entrepôtContact = new EntrepôtContactStatique();
const entrepôtItemsCyber = new EntrepôtItemsCyberStatique();
const entrepotSessionDeGroupe = new EntrepotSessionDeGroupePostgres();
const entrepotSecretHachage = new EntrepotSecretHachagePostgres();
const adaptateurRechercheEntreprise = new AdaptateurRechercheEntrepriseGouv(adaptateurEnvironnement, rapporteur);

const entrepotGuide: EntrepotGuide = new EntrepotGuideGrist({
  adaptateurEnvironnement,
});

const entrepotGuideTravail: EntrepotGuideTravail = new EntrepotGuideTravailGrist({
  adaptateurEnvironnement,
});

const entrepotExigence: EntrepotExigence = new EntrepotExigenceGrist({
  rapporteur,
  adaptateurEnvironnement,
});

const entrepotMesure: EntrepotMesure = new EntrepotMesurePostgres(entrepotExigence);
const entrepôtModule = new EntrepôtModulePostgres(entrepotMesure);

const entrepotUtilisateur = new EntrepotUtilisateurMPAPostgres({
  adaptateurProfilAnssi,
  adaptateurRechercheEntreprise,
  adaptateurChiffrement,
  adaptateurHachage,
  entrepotMesure,
  rapporteur,
});

const entrepôtRésultatTestMaturité = new EntrepôtRésultatTestMaturitéPostgres({
  adaptateurHachage,
  entrepotUtilisateur,
});

const entrepôtQuestionVraieFausseStatique = new EntrepôtQuestionVraieFausseStatique();

const entrepotPriseEnCompte = new EntrepotPriseEnComptePostgres(adaptateurHachage, entrepotMesure);

const entrepotReactionMiniTest = new EntrepotReactionMiniTestPostgres();

const messagerieInstantanee = messagerieMattermost({ adaptateurEnvironnement });

const busEvenements = new BusEvenements(rapporteur);
cableTousLesAbonnes({
  busEvenements,
  adaptateurEmail,
  adaptateurJournal,
  adaptateurHorloge,
  adaptateurHachage,
  entrepotFavori,
  messagerieInstantanee,
});

const crispIdSite = process.env.CRISP_ID_SITE;
const crispCleApi = process.env.CRISP_CLE_API;
if (!crispIdSite || !crispCleApi) {
  console.error('💥 Variables CRISP_ID_SITE et/ou CRISP_CLE_API manquantes');
  process.exit(1);
}

const cmsCrisp = new CmsCrisp(crispIdSite, crispCleApi);

const serviceCoherenceSecretsHachage = fabriqueServiceVerificationCoherenceSecretsHachage({
  adaptateurEnvironnement,
  entrepotSecretHachage,
  adaptateurHachage,
});

const cellar = adaptateurCellar(adaptateurEnvironnement);

const serviceSanteGuides = fabriqueServiceSanteGuides(cellar);

const entrepôtArticle = new EntrepôtArticleCrisp(cmsCrisp, adaptateurEnvironnement, rapporteur);
const adaptateurEnrichissement = await fabriqueAdaptateurEnrichissement(
  adaptateurEnvironnement,
  fournisseurChemin,
  entrepotGuide,
  entrepotExigence,
  entrepotFinancement,
  entrepôtArticle,
  entrepôtContact,
  entrepôtItemsCyber,
  rapporteur
);

const attributionParcours = fabriqueAttributionParcours({ entrepotUtilisateur, busEvenements });
const attributionParcoursMesure = fabriqueAttributionParcoursMesure({
  entrepotMesure,
  attributionParcours,
  entrepôtModule,
});
const publieMesureConsultée = fabriquePublieMesureConsultée({ busEvenements });

const entrepôtRésultatTestVraiFaux = new EntrepôtRésultatTestVraiFauxPostgres({
  adaptateurHachage,
  entrepotUtilisateur,
});

const entrepôtRésultatTestHameçonnage = new EntrepôtRésultatTestHameçonnagePostgres({
  adaptateurHachage,
  entrepotUtilisateur,
});

const entrepôtRésultatTestExposition = new EntrepôtRésultatTestExpositionPostgres({
  adaptateurHachage,
  entrepotUtilisateur,
});

const entrepôtRésultatTestRéflexesCyber = new EntrepôtRésultatTestRéflexesCyberPostgres({
  adaptateurHachage,
  entrepotUtilisateur,
});

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST;

(async () => {
  try {
    await serviceCoherenceSecretsHachage.verifieCoherenceSecrets();
  } catch (raison: unknown) {
    console.error((raison as Error).message);
    // @ts-expect-error L’erreur peut contenir plusieurs erreurs
    console.error(raison.errors.map((e: Error) => e.message).join('\n'));
    process.exit(1);
  }

  console.log('✅ Vérification des secrets réussie');

  const serveur = creeServeur({
    fournisseurChemin,
    middleware: fabriqueMiddleware({
      adaptateurJWT: adaptateurJWT(adaptateurEnvironnement),
      fournisseurChemin,
      adaptateurEnvironnement,
      adaptateurEnrichissement,
    }),
    adaptateurOIDC,
    adaptateurJWT: adaptateurJWT(adaptateurEnvironnement),
    rapporteur,
    controleurErreurs: sentryConfiguré ? controleurErreursSentry : (erreur, _requete, _reponse, suite) => suite(erreur),
    busEvenements,
    entrepotUtilisateur,
    reseau: {
      trustProxy: adaptateurEnvironnement.serveur.trustProxy(),
      maxRequetesParMinutes: adaptateurEnvironnement.serveur.maxRequetesParMinute(),
      maxRequetesParMinuteAPI: adaptateurEnvironnement.serveur.maxRequetesParMinuteAPI(),
      maxRequetesParMinuteRetoursUtilisateurs:
        adaptateurEnvironnement.serveur.maxRequetesParMinuteRetoursUtilisateurs(),
      ipAutorisees: adaptateurEnvironnement.serveur.ipAutorisees(),
    },
    adaptateurRechercheEntreprise,
    adaptateurProfilAnssi,
    entrepôtRésultatTestMaturité,
    entrepotFavori,
    entrepotSessionDeGroupe,
    adaptateurMonAideCyber,
    adaptateurObservatoireMAC,
    adaptateurEnvironnement,
    generateurCodeSessionDeGroupe: new GenerateurAleatoireCodeSessionDeGroupe(entrepotSessionDeGroupe),
    adaptateurHachage,
    adaptateurHorloge,
    messagerieInstantanee,
    entrepôtArticle,
    entrepôtContact,
    entrepôtItemsCyber,
    entrepotFinancement,
    entrepotGuide,
    entrepotGuideTravail: entrepotGuideTravail,
    entrepotExigence,
    entrepotMesure,
    entrepotPriseEnCompte,
    entrepotReactionMiniTest,
    entrepôtModule,
    entrepôtQuestionVraieFausse: entrepôtQuestionVraieFausseStatique,
    entrepôtRésultatTestVraiFaux: entrepôtRésultatTestVraiFaux,
    entrepôtRésultatTestHameçonnage: entrepôtRésultatTestHameçonnage,
    entrepôtRésultatTestExposition: entrepôtRésultatTestExposition,
    entrepôtRésultatTestRéflexesCyber: entrepôtRésultatTestRéflexesCyber,
    cellar,
    serviceSanteGuides,
    adaptateurEmail,
    generateurImage: new GenerateurImageAvif(),
    serviceRécompensesCyberDépart: new ServiceRécompensesCyberDépart(fournisseurChemin),
    serviceModeleAnnuaireDeCrise: new ServiceModeleAnnuaireDeCrise(
      fournisseurChemin,
      entrepôtContact,
      adaptateurHorloge
    ),
    serviceModèleListeDActivités: new ServiceModèleListeDActivités(fournisseurChemin, adaptateurHorloge),
    serviceModèleRACI: new ServiceModèleRACI(fournisseurChemin, adaptateurHorloge),
    serviceModèleModificationMotsDePasse: new ServiceModèleModificationMotsDePasse(
      fournisseurChemin,
      adaptateurHorloge
    ),
    serviceModèleRevueComptesUtilisateurs: new ServiceModèleRevueComptesUtilisateurs(
      fournisseurChemin,
      adaptateurHorloge
    ),
    serviceModèleRevueDroitsDAccès: new ServiceModèleRevueDroitsDAccès(fournisseurChemin, adaptateurHorloge),
    serviceModeleListePrestatairesEtFournisseurs: new ServiceModèleListeDesPrestatairesEtFournisseurs(
      fournisseurChemin,
      adaptateurHorloge
    ),
    serviceModeleListeInterconnexions: new ServiceModèleListeDesInterconnexions(fournisseurChemin, adaptateurHorloge),
    serviceModèleAnalyseDeConformité: new ServiceModèleAnalyseDeConformité(fournisseurChemin, adaptateurHorloge),
    serviceModèleCartographie: new ServiceModèleCartographie(fournisseurChemin, adaptateurHorloge),
    serviceModeleInventaireComposantsObsoletes: new ServiceModèleInventaireDesComposantsObsolètes(
      fournisseurChemin,
      adaptateurHorloge
    ),
    adaptateurCompression,
    gestionnairesRequêtesComplémentaires: {
      attributionParcours,
      attributionParcoursMesure,
      publieMesureConsultée,
    },
    adaptateurStatistiqueMiniTests,
    adaptateurStatistiqueParcours,
    serviceObservatoire: new ServiceObservatoireAvecCache({
      adaptateurObservatoireMSS,
      adaptateurObservatoireMSC,
      adaptateurObservatoireMAC,
      adaptateurObservatoireMenaceCyber: new AdaptateurObservatoireMenaceCyber(),
    }),
  });

  const annonceEcoute = () => {
    console.log(`Le serveur écoute sur le port ${port}`);
  };

  if (host) {
    serveur.listen(port, host, annonceEcoute);
  } else {
    serveur.listen(port, annonceEcoute);
  }
})();
