import { join } from 'path';
import { ErrorRequestHandler } from 'express';

import { AdaptateurEmail } from '@metier/adaptateurEmail.js';
import { MessagerieInstantanee } from '@metier/messagerieInstantanee.js';
import { Parcours } from '@metier/parcours.js';
import { Rapporteur } from '@metier/rapporteur.js';
import { ServiceObservatoire } from '@metier/serviceObservatoire.js';
import { AdaptateurJWT } from '@api/adaptateurJWT.js';
import { ConfigurationServeur } from '@api/configurationServeur.js';
import { FournisseurChemin } from '@api/fournisseurChemin.js';
import { ServiceRécompensesCyberDépart } from '@api/mesures/ressourceRecompensesCyberDepart/serviceRecompensesCyberDepart.js';
import { fabriqueMiddleware, GestionnaireRequêtesComplémentaires, Middleware } from '@api/middlewares/middleware.js';
import { AdaptateurOIDC } from '@api/oidc/adaptateurOIDC.js';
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
import { AdaptateurCellar } from '@infra/adaptateurCellar.js';
import { adaptateurCompression } from '@infra/adaptateurCompression.js';
import { AdaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { adaptateurMonAideCyberVide } from '@infra/adaptateurMonAideCyberVide.js';
import { AdaptateurProfilAnssi } from '@infra/adaptateurProfilAnssi.js';
import { AdaptateurRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';
import { AdaptateurStatistiqueMiniTestsMémoire } from '@infra/adaptateurStatistiqueMiniTestsMemoire.js';
import { AdaptateurStatistiqueParcoursMémoire } from '@infra/adaptateurStatistiqueParcoursMemoire.js';
import { AdaptateurEnrichissement } from '@infra/enrichissement/adaptateurEnrichissement.js';
import { EntrepôtContactStatique } from '@infra/entrepotContactStatique.js';
import { EntrepôtItemsCyberStatique } from '@infra/items-cyber/entrepotItemsCyberStatique.js';
import { AdaptateurObservatoireMACMemoire } from '@infra/observatoireDesDonnees/adaptateurObservatoireMACMemoire.js';
import { AdaptateurObservatoireMenaceCyber } from '@infra/observatoireDesDonnees/adaptateurObservatoireMenaceCyberMemoire.js';
import { AdaptateurObservatoireMSCMemoire } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSCMemoire.js';
import { AdaptateurObservatoireMSSMemoire } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSSMemoire.js';

import { fabriqueBusPourLesTests } from '../bus/busPourLesTests.js';
import { fabriqueAdaptateurHorloge } from '../infra/adaptateurHorlogePourLesTests.js';
import { EntrepôtArticleMémoire } from '../persistance/entrepotArticleMemoire.js';
import { EntrepotExigenceMemoire } from '../persistance/entrepotExigenceMemoire.js';
import { EntrepotFavoriMemoire } from '../persistance/entrepotFavoriMemoire.js';
import { EntrepotFinancementMemoire } from '../persistance/entrepotFinancementMemoire.js';
import { EntrepotGuideMemoire } from '../persistance/entrepotGuideMemoire.js';
import { EntrepotGuideTravailMemoire } from '../persistance/entrepotGuideTravailMemoire.js';
import { EntrepotMesureMemoire } from '../persistance/entrepotMesureMemoire.js';
import { EntrepôtModuleMémoire } from '../persistance/entrepotModuleMemoire.js';
import { EntrepotPriseEnCompteMemoire } from '../persistance/entrepotPriseEnCompteMemoire.js';
import { EntrepôtQuestionVraieFausseMémoire } from '../persistance/entrepotQuestionVraieFausseMemoire.js';
import { EntrepotReactionMiniTestMemoire } from '../persistance/entrepotReactionMiniTestMemoire.js';
import { EntrepôtRésultatTestExpositionMémoire } from '../persistance/entrepotResultatTestExpositionMemoire.js';
import { EntrepôtRésultatTestHameçonnageMémoire } from '../persistance/entrepotResultatTestHameconnageMemoire.js';
import { EntrepôtRésultatTestMaturitéMémoire } from '../persistance/entrepotResultatTestMaturiteMemoire.js';
import { EntrepôtRésultatTestRéflexesCyberMémoire } from '../persistance/entrepotResultatTestReflexesCyberMemoire.js';
import { EntrepôtRésultatTestVraiFauxMémoire } from '../persistance/entrepotResultatTestVraiFauxMemoire.js';
import { EntrepotSessionDeGroupeMemoire } from '../persistance/entrepotSessionDeGroupeMemoire.js';
import { EntrepotUtilisateurMemoire } from '../persistance/entrepotUtilisateurMemoire.js';

const fauxControleurErreurs: ErrorRequestHandler = (erreur, _requete, _reponse, suite) => suite(erreur);

export const fauxRapporteur: Rapporteur = {
  erreur: () => {},
};

export const ressourceFactice = (): string => join(process.cwd(), 'tests', 'ressources', 'factice.html');
export const typstFactice = (): string => join(process.cwd(), 'tests', 'ressources', 'factice.typ');
export const fauxFournisseurDeChemin: FournisseurChemin = {
  front: {
    sitemapXml: () => '',
    police: (nomDePolice: string) => join(process.cwd(), '..', 'front', 'assets', 'fonts', nomDePolice),
  },
  back: {
    csvNis2Simulateur: () =>
      join(process.cwd(), 'src', 'metier', 'nis2-simulateur', 'questionnaire', 'specifications-completes.csv'),
    attestationTypCyberdepart: () =>
      join(process.cwd(), 'src', 'api', 'mesures', 'ressourceRecompensesCyberDepart', 'attestation', 'attestation.typ'),
    badgePngRécompenseCyberdepart: () =>
      join(process.cwd(), 'src', 'api', 'mesures', 'ressourceRecompensesCyberDepart', 'badge.png'),
    banniereSvgRécompenseCyberdepart: () =>
      join(process.cwd(), 'src', 'api', 'mesures', 'ressourceRecompensesCyberDepart', 'banniere.svg'),
    modèleAnnuaireDeCrise: () =>
      join(process.cwd(), 'src', 'api', 'outils', 'modeleAnnuaireDeCrise', 'modele-annuaire-de-crise.xlsx'),
    modèleModificationsMotsDePasse: () =>
      join(
        process.cwd(),
        'src',
        'api',
        'outils',
        'modeleModificationMotsDePasse',
        'modele-modifications-mots-de-passe.xlsx'
      ),
    modèleListeDActivités: () =>
      join(process.cwd(), 'src', 'api', 'outils', 'modeleListeDActivites', 'modele-liste-d-activites.xlsx'),
    modèleRACI: () => join(process.cwd(), 'src', 'api', 'outils', 'modeleRaci', 'modele-raci.xlsx'),
    modèleRevueComptesUtilisateurs: () =>
      join(
        process.cwd(),
        'src',
        'api',
        'outils',
        'modeleRevueComptesUtilisateurs',
        'modele-revue-comptes-utilisateurs.xlsx'
      ),
    modèleRevueDroitsDAccès: () =>
      join(process.cwd(), 'src', 'api', 'outils', 'modeleRevueDroitsDAcces', 'modele-revue-droits-d-acces.xlsx'),
    modèleListeDesPrestatairesEtFournisseurs: () =>
      join(
        process.cwd(),
        'src',
        'api',
        'outils',
        'modeleListePrestatairesEtFournisseurs',
        'modele-liste-prestataires-et-fournisseurs.xlsx'
      ),
    modèleListeDesInterconnexions: () =>
      join(process.cwd(), 'src', 'api', 'outils', 'modeleListeInterconnexions', 'modele-liste-interconnexions.xlsx'),
    modèleAnalyseDeConformité: () =>
      join(process.cwd(), 'src', 'api', 'outils', 'modeleAnalyseDeConformite', 'modele-analyse-de-conformite.xlsx'),
    planDActionDeConformité: () =>
      join(process.cwd(), 'src', 'api', 'outils', 'planDActionDeConformite', 'plan-daction-de-conformite.xlsx'),
    modèleCartographie: () =>
      join(process.cwd(), 'src', 'api', 'outils', 'modeleCartographie', 'modele-cartographie.xlsx'),
    modèleInventaireDesComposantsObsolètes: () =>
      join(
        process.cwd(),
        'src',
        'api',
        'outils',
        'modele-inventaire-composants-obsoletes',
        'modele-inventaire-composants-obsoletes.xlsx'
      ),
    modèleSuiviDesArrivées: () =>
      join(process.cwd(), 'src', 'api', 'outils', 'modeleSuiviDesArrivees', 'modele-suivi-des-arrivees.docx'),
    modèleSuiviDeChangementDeFonction: () =>
      join(
        process.cwd(),
        'src',
        'api',
        'outils',
        'modeleSuiviDeChangementDeFonction',
        'modele-suivi-de-changement-de-fonction.docx'
      ),
    modèleSuiviDesDéparts: () =>
      join(process.cwd(), 'src', 'api', 'outils', 'modeleSuiviDesDeparts', 'modele-suivi-des-departs.docx'),
  },
  jekyll: {
    page403: () => ressourceFactice(),
    page404: () => ressourceFactice(),
    pageMaintenance: () => ressourceFactice(),
    robotsTxt: () => ressourceFactice(),
    llmsTxt: () => ressourceFactice(),
    page: (_nom: string) => ressourceFactice(),
    ressource: (_nom: string) => ressourceFactice(),
    service: (_nom: string) => ressourceFactice(),
    composantSvelteCompilé: (_nom: string) => ressourceFactice(),

    assets: () => ressourceFactice(),
    scripts: () => ressourceFactice(),
    libSvelte: () => ressourceFactice(),
    favicon: () => ressourceFactice(),
  },
};

export const fauxAdaptateurOIDC: AdaptateurOIDC = {
  recupereInformationsUtilisateur: async (_accessToken: string) => ({
    email: '',
    nom: '',
    prenom: '',
    siret: '',
  }),
  recupereJeton: async (_requete) => ({
    accessToken: '',
    idToken: '',
    sujet: '',
    connexionAvecMFA: false,
    acr: undefined,
  }),
  genereDemandeAutorisation: async () => ({
    url: '',
    nonce: '',
    state: '',
  }),
  genereDemandeDeconnexion: async (_) => ({ url: '', state: '' }),
};

export const fauxAdaptateurJWT: AdaptateurJWT = {
  genereToken: (_: Record<string, unknown>) => '',
  decode: (_: string) => ({}),
};

export const fauxAdaptateurEnrichissement: AdaptateurEnrichissement = {
  enrichisAvecComposants: async (contenuPage) => contenuPage,
};

const fausseOrganisation = {
  nom: '',
  departement: '86',
  codeSecteur: 'A',
  codeRegion: 'FR-971',
  codeTrancheEffectif: '11',
  estAssociation: false,
  estCollectivite: false,
  codeActivite: '84.11Z',
};

export const fauxAdaptateurRechercheEntreprise: AdaptateurRechercheEntreprise = {
  rechercheOrganisation: async (siret: string, __: string | null) => ({
    ...fausseOrganisation,
    siret,
  }),
  rechercheOrganisations: async (siret: string, __: string | null) => [
    {
      ...fausseOrganisation,
      siret,
    },
  ],
  rechercheOrganisationDetaillee: async () => ({
    natureJuridique: '5710',
    categorieEntreprise: 'PME',
    trancheEffectifSalarie: '11',
    finances: null,
    complements: { collectiviteTerritoriale: null, estAssociation: false },
    sectionActivitePrincipale: 'A',
    departement: '86',
    region: '75',
  }),
};

export const fauxAdaptateurProfilAnssi: AdaptateurProfilAnssi = {
  metsAJour: async () => undefined,
  recupere: async () => undefined,
  recherche: async () => [],
};

const entrepotUtilisateur = new EntrepotUtilisateurMemoire();

const CINQ_MINUTES = Temporal.Duration.from({ minutes: 5 });

export const fauxAdaptateurEnvironnement: AdaptateurEnvironnement = {
  versionDeConstruction: () => '',
  chiffrement: {
    cleChaCha20Hex: () => 'uneCléCha20Hex',
  },
  hachage: {
    tousLesSecretsDeHachage: () => [{ version: 1, secret: 'secret' }],
  },
  urlBaseMSC: () => 'http://localhost',
  oidc: {
    authentificationMultiFacteursDésactivée: () => true,
    urlRedirectionApresAuthentification: () => '',
    urlRedirectionApresDeconnexion: () => '',
    urlBase: () => '',
    clientId: () => '',
    clientSecret: () => '',
  },
  serveur: {
    trustProxy: () => 0,
    maxRequetesParMinute: () => 0,
    maxRequetesParMinuteAPI: () => 200,
    maxRequetesParMinuteRetoursUtilisateurs: () => 50,
    ipAutorisees: () => false,
  },
  sentry: {
    dsn: () => '',
    environnement: () => '',
  },
  crisp: {
    catégorieDuBlog: () => 'fauxIdCatégorieBlog',
    duréeDuCache: () => CINQ_MINUTES,
  },
  maintenance: {
    actif: () => false,
    detailsPreparation: () => undefined,
  },
  repartition: {
    nombreMinimumDeResultats: () => 2,
  },
  mattermost: {
    webhookAvisUtilisateur: () => '',
    webhookRetourExperience: () => '',
    webhookAvisMesure: () => '',
    webhookReportingTechnique: () => '',
  },
  grist: {
    baseURL: () => 'http://grist',
    cleApi: () => 'FAUSSE_CLE_API',
    financement: {
      urlTable: () => 'http://grist/api/docs/idDeMonDocument/tables/idDeMaTable/records',
      cleApi: () => 'FAUSSE_CLE_API',
    },
    gestionGuides: {
      urlTable: () => 'http://grist/api/docs/idDocumentGuidesTravail/tables/idTableGuidesTravail/records',
      cleApi: () => 'FAUSSE_CLE_API_GUIDES_TRAVAIL',
    },
    guides: {
      urlTable: () => 'http://grist/api/docs/idDocumentGuides/tables/idTableGuides/records',
      cleApi: () => 'FAUSSE_CLE_API_GUIDES',
    },
    nis2: {
      idDocument: () => 'idDeDocumentSocle',
      cleApi: () => 'FAUSSE_CLE_API_SOCLE',
    },
    duréeCache: () => CINQ_MINUTES,
  },
  urlCellar: {
    guides: () => 'https://guides.notre-cellar/',
    ressourcesCyber: () => 'https://ressources-cyber.notre-cellar/',
    visas: () => 'https://visas.notre-cellar/',
  },
  cellar: {
    region: () => '',
    url: () => 'https://notre-cellar/',
    gestionGuides: {
      nomDuBucket: () => 'gestion-guides',
    },
  },
  matomo: {
    idSite: () => '227',
  },
  monAideCyber: {
    url: () => 'https://demo.monaidecyber.fr',
    duréeCacheStatistiques: () => CINQ_MINUTES,
  },
  fonctionnalites: undefined,
  appEnv: () => 'local',
  nodeEnv: () => 'developpement',
  rechercheEntreprise: {
    apiUrl: () => 'http://recherche-entreprise',
  },
  siret: {
    desactiveValidationStricte: () => false,
  },
  secrets: {
    jwt: () => 'FAUX_SECRET_JWT',
    cookie: () => 'FAUX_SECRET_COOKIE',
  },
  brevo: {
    cléAPI: () => 'FAUSSE_CLE_API_BREVO',
    url: () => 'FAUSSE_URL_BREVO',
  },
  journal: {
    baseDeDonnéesActive: () => false,
  },
  observatoire: {
    urlServeur: () => undefined,
  },
};

const vraiMiddleware = fabriqueMiddleware({
  adaptateurJWT: fauxAdaptateurJWT,
  fournisseurChemin: fauxFournisseurDeChemin,
  adaptateurEnvironnement: fauxAdaptateurEnvironnement,
  adaptateurEnrichissement: fauxAdaptateurEnrichissement,
});

export const fauxMiddleware: Middleware = {
  ajouteMethodeEnrichissement: vraiMiddleware.ajouteMethodeEnrichissement,
  positionneLesCsp: () => async (_, __, suite) => {
    suite();
  },
  interdisLaMiseEnCache: async (_, __, suite) => {
    suite();
  },
  verifieJWT: async (_, __, suite) => {
    suite();
  },
  verifieJWTNavigation: async (_, __, suite) => {
    suite();
  },
  ajouteUtilisateurARequete: (_, __) => async (_, __, suite) => suite(),
  verifieModeMaintenance: async (_, __, suite) => suite(),
};

const fauxAdaptateurMonAideCyber = adaptateurMonAideCyberVide();

const fauxGenerateurCodeSessionDeGroupe = {
  genere: async () => 'hello',
};

export const fausseMessagerieInstantanee: MessagerieInstantanee = {
  notifieRapportTechnique: async () => {},
  notifieUnRetourExperience: async () => {},
  notifieUnAvisUtilisateur: async () => {},
  notifieUnAvisParcours: async () => {},
  notifieUnAvisNegatifSurUneMesure: async () => {},
  notifieUnRetourNégatifSurMiniTest: async () => {},
  notifieUnRetourNégatifSurArticle: async () => {},
  notifieUnRetourNégatifSurOutil: async () => {},
};

export const fauxAdaptateurHachage: AdaptateurHachage = {
  hache: (valeur: string): string => `${valeur}-hache`,
  hacheBCrypt: async (valeur: string): Promise<string> => `${valeur}-hacheBCrypt`,
  compareBCrypt: async (_valeurEnClair: string, _empreinte: string): Promise<boolean> => true,
  hacheAvecUnSeulSecret: (valeur: string, secret: string): string => `${valeur}-${secret}-hache`,
};

export const fauxAdaptateurCellar: AdaptateurCellar = {
  existe: async () => true,
  get: async () => undefined,
  getStream: async () => undefined,
  depose: async () => undefined,
  supprime: async () => undefined,
};

export const fauxAdaptateurEmail: AdaptateurEmail = {
  envoieEmailBienvenue: async () => {},
  inscrisAInfolettre: async () => {},
  creeContactBrevo: async () => {},
  metsÀJourMesureConsultée: async () => {},
  metsÀJourMesurePriseEnCompte: async () => {},
  metsÀJourModuleTerminé: async () => {},
  metsÀJourBadgeCyberdépartDébloqué: async () => {},
  metsÀJourParcoursChangé: async () => {},
  metsÀJourParcoursRejoint: async () => {},
  metsÀJourParcoursAllégéTerminé: async () => {},
  metsÀJourParcoursCompletTerminé: async () => {},
};

export const fauxGestionnaireRequêtesComplémentaires: GestionnaireRequêtesComplémentaires = {
  attributionParcours: (_parcours: Parcours) => async (_requête, _réponse, suite) => {
    suite();
  },
  attributionParcoursMesure: async (_requête, _réponse, suite) => {
    suite();
  },
  publieMesureConsultée: async (_requête, _réponse, suite) => {
    suite();
  },
};

export const fauxAdaptateurHorloge = fabriqueAdaptateurHorloge();

const entrepôtContact = new EntrepôtContactStatique();

export const configurationDeTestDuServeur: ConfigurationServeur = {
  adaptateurEnvironnement: fauxAdaptateurEnvironnement,
  rapporteur: fauxRapporteur,
  controleurErreurs: fauxControleurErreurs,
  adaptateurHachage: fauxAdaptateurHachage,
  adaptateurHorloge: fauxAdaptateurHorloge,
  adaptateurJWT: fauxAdaptateurJWT,
  adaptateurMonAideCyber: fauxAdaptateurMonAideCyber,
  adaptateurObservatoireMAC: new AdaptateurObservatoireMACMemoire(),
  adaptateurOIDC: fauxAdaptateurOIDC,
  adaptateurProfilAnssi: fauxAdaptateurProfilAnssi,
  adaptateurRechercheEntreprise: fauxAdaptateurRechercheEntreprise,
  adaptateurStatistiqueMiniTests: new AdaptateurStatistiqueMiniTestsMémoire(),
  adaptateurStatistiqueParcours: new AdaptateurStatistiqueParcoursMémoire(),
  busEvenements: fabriqueBusPourLesTests(fauxRapporteur),
  entrepôtArticle: new EntrepôtArticleMémoire(),
  entrepotFavori: new EntrepotFavoriMemoire(),
  entrepôtContact,
  entrepôtItemsCyber: new EntrepôtItemsCyberStatique(),
  entrepotFinancement: new EntrepotFinancementMemoire(),
  entrepotGuide: new EntrepotGuideMemoire(),
  entrepotGuideTravail: new EntrepotGuideTravailMemoire(),
  entrepotSessionDeGroupe: new EntrepotSessionDeGroupeMemoire(),
  entrepotExigence: new EntrepotExigenceMemoire(),
  entrepotMesure: new EntrepotMesureMemoire(),
  entrepotPriseEnCompte: new EntrepotPriseEnCompteMemoire(),
  entrepotReactionMiniTest: new EntrepotReactionMiniTestMemoire(),
  entrepôtModule: new EntrepôtModuleMémoire(),
  entrepôtQuestionVraieFausse: new EntrepôtQuestionVraieFausseMémoire(),
  entrepôtRésultatTestMaturité: new EntrepôtRésultatTestMaturitéMémoire(),
  entrepôtRésultatTestVraiFaux: new EntrepôtRésultatTestVraiFauxMémoire(),
  entrepôtRésultatTestHameçonnage: new EntrepôtRésultatTestHameçonnageMémoire(),
  entrepôtRésultatTestExposition: new EntrepôtRésultatTestExpositionMémoire(),
  entrepôtRésultatTestRéflexesCyber: new EntrepôtRésultatTestRéflexesCyberMémoire(),
  serviceObservatoire: new ServiceObservatoire({
    adaptateurObservatoireMSS: new AdaptateurObservatoireMSSMemoire(),
    adaptateurObservatoireMAC: new AdaptateurObservatoireMACMemoire(),
    adaptateurObservatoireMSC: new AdaptateurObservatoireMSCMemoire(),
    adaptateurObservatoireMenaceCyber: new AdaptateurObservatoireMenaceCyber(),
  }),
  serviceRécompensesCyberDépart: new ServiceRécompensesCyberDépart(fauxFournisseurDeChemin),
  serviceModeleAnnuaireDeCrise: new ServiceModeleAnnuaireDeCrise(
    fauxFournisseurDeChemin,
    entrepôtContact,
    fauxAdaptateurHorloge
  ),
  serviceModèleListeDActivités: new ServiceModèleListeDActivités(fauxFournisseurDeChemin, fauxAdaptateurHorloge),
  serviceModèleRACI: new ServiceModèleRACI(fauxFournisseurDeChemin, fauxAdaptateurHorloge),
  serviceModèleModificationMotsDePasse: new ServiceModèleModificationMotsDePasse(
    fauxFournisseurDeChemin,
    fauxAdaptateurHorloge
  ),
  serviceModèleRevueComptesUtilisateurs: new ServiceModèleRevueComptesUtilisateurs(
    fauxFournisseurDeChemin,
    fauxAdaptateurHorloge
  ),
  serviceModèleRevueDroitsDAccès: new ServiceModèleRevueDroitsDAccès(fauxFournisseurDeChemin, fauxAdaptateurHorloge),
  serviceModeleListePrestatairesEtFournisseurs: new ServiceModèleListeDesPrestatairesEtFournisseurs(
    fauxFournisseurDeChemin,
    fauxAdaptateurHorloge
  ),
  serviceModeleListeInterconnexions: new ServiceModèleListeDesInterconnexions(
    fauxFournisseurDeChemin,
    fauxAdaptateurHorloge
  ),
  serviceModèleAnalyseDeConformité: new ServiceModèleAnalyseDeConformité(
    fauxFournisseurDeChemin,
    fauxAdaptateurHorloge
  ),
  serviceModèleCartographie: new ServiceModèleCartographie(fauxFournisseurDeChemin, fauxAdaptateurHorloge),
  serviceModeleInventaireComposantsObsoletes: new ServiceModèleInventaireDesComposantsObsolètes(
    fauxFournisseurDeChemin,
    fauxAdaptateurHorloge
  ),
  entrepotUtilisateur,
  fournisseurChemin: fauxFournisseurDeChemin,
  generateurCodeSessionDeGroupe: fauxGenerateurCodeSessionDeGroupe,
  messagerieInstantanee: fausseMessagerieInstantanee,
  middleware: vraiMiddleware,
  reseau: {
    trustProxy: 0,
    maxRequetesParMinutes: 10,
    maxRequetesParMinuteAPI: 10,
    maxRequetesParMinuteRetoursUtilisateurs: 10,
    ipAutorisees: false,
  },
  cellar: fauxAdaptateurCellar,
  serviceSanteGuides: {
    calculeSante: async () => ({
      guidesEnBonneSante: [],
      guidesAvecProbleme: [],
    }),
  },
  adaptateurEmail: fauxAdaptateurEmail,
  generateurImage: {
    depuisPdf: async (pdfOriginal) => {
      return pdfOriginal;
    },
  },
  adaptateurCompression,
  gestionnairesRequêtesComplémentaires: fauxGestionnaireRequêtesComplémentaires,
};
