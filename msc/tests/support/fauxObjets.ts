import { join } from 'path';
import { GestionnaireRequêtesComplémentaires } from '#server/application/navigation/navigationConnectee';
import { ConfigurationServeur } from '#server/configurationServeur';
import { fabriqueBusPourLesTests } from '#tests/support/bus/busPourLesTests';
import { fabriqueAdaptateurHorloge } from '#tests/support/infra/adaptateurHorlogePourLesTests';
import { EntrepôtArticleMémoire } from '#tests/support/persistance/entrepotArticleMemoire';
import { EntrepotExigenceMemoire } from '#tests/support/persistance/entrepotExigenceMemoire';
import { EntrepotFavoriMemoire } from '#tests/support/persistance/entrepotFavoriMemoire';
import { EntrepotFinancementMemoire } from '#tests/support/persistance/entrepotFinancementMemoire';
import { EntrepotGuideMemoire } from '#tests/support/persistance/entrepotGuideMemoire';
import { EntrepotGuideTravailMemoire } from '#tests/support/persistance/entrepotGuideTravailMemoire';
import { EntrepotMesureMemoire } from '#tests/support/persistance/entrepotMesureMemoire';
import { EntrepôtModuleMémoire } from '#tests/support/persistance/entrepotModuleMemoire';
import { EntrepotPriseEnCompteMemoire } from '#tests/support/persistance/entrepotPriseEnCompteMemoire';
import { EntrepôtQuestionVraieFausseMémoire } from '#tests/support/persistance/entrepotQuestionVraieFausseMemoire';
import { EntrepotReactionMiniTestMemoire } from '#tests/support/persistance/entrepotReactionMiniTestMemoire';
import { EntrepôtRésultatTestExpositionMémoire } from '#tests/support/persistance/entrepotResultatTestExpositionMemoire';
import { EntrepôtRésultatTestHameçonnageMémoire } from '#tests/support/persistance/entrepotResultatTestHameconnageMemoire';
import { EntrepôtRésultatTestMaturitéMémoire } from '#tests/support/persistance/entrepotResultatTestMaturiteMemoire';
import { EntrepôtRésultatTestRéflexesCyberMémoire } from '#tests/support/persistance/entrepotResultatTestReflexesCyberMemoire';
import { EntrepôtRésultatTestVraiFauxMémoire } from '#tests/support/persistance/entrepotResultatTestVraiFauxMemoire';
import { EntrepotSessionDeGroupeMemoire } from '#tests/support/persistance/entrepotSessionDeGroupeMemoire';
import { EntrepotUtilisateurMemoire } from '#tests/support/persistance/entrepotUtilisateurMemoire';

import { AdaptateurEmail } from '@metier/adaptateurEmail.js';
import { MessagerieInstantanee } from '@metier/messagerieInstantanee.js';
import { Rapporteur } from '@metier/rapporteur.js';
import { ServiceObservatoire } from '@metier/serviceObservatoire.js';
import { AdaptateurCellar } from '@infra/adaptateurCellar.js';
import { adaptateurCompression } from '@infra/adaptateurCompression.js';
import { AdaptateurEnvironnement } from '@infra/adaptateurEnvironnement.js';
import { AdaptateurHachage } from '@infra/adaptateurHachage.js';
import { AdaptateurJWT } from '@infra/adaptateurJWT.js';
import { adaptateurMonAideCyberVide } from '@infra/adaptateurMonAideCyberVide.js';
import { AdaptateurProfilAnssi } from '@infra/adaptateurProfilAnssi.js';
import { AdaptateurRechercheEntreprise } from '@infra/adaptateurRechercheEntreprise.js';
import { AdaptateurStatistiqueMiniTestsMémoire } from '@infra/adaptateurStatistiqueMiniTestsMemoire.js';
import { AdaptateurStatistiqueParcoursMémoire } from '@infra/adaptateurStatistiqueParcoursMemoire.js';
import { EntrepôtContactStatique } from '@infra/entrepotContactStatique.js';
import { fournisseurChemin } from '@infra/fournisseurChemin.js';
import { AdaptateurObservatoireMACMemoire } from '@infra/observatoireDesDonnees/adaptateurObservatoireMACMemoire.js';
import { AdaptateurObservatoireMenaceCyber } from '@infra/observatoireDesDonnees/adaptateurObservatoireMenaceCyberMemoire.js';
import { AdaptateurObservatoireMSCMemoire } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSCMemoire.js';
import { AdaptateurObservatoireMSSMemoire } from '@infra/observatoireDesDonnees/adaptateurObservatoireMSSMemoire.js';
import { AdaptateurOIDC } from '@infra/oidc/adaptateurOIDC.js';
import { ServiceModèleInventaireDesComposantsObsolètes } from '@infra/outils/modele-inventaire-composants-obsoletes/serviceModeleInventaireComposantsObsoletes.js';
import { ServiceModèleAnalyseDeConformité } from '@infra/outils/modeleAnalyseDeConformite/serviceModeleAnalyseDeConformite.js';
import { ServiceModeleAnnuaireDeCrise } from '@infra/outils/modeleAnnuaireDeCrise/serviceModeleAnnuaireDeCrise.js';
import { ServiceModèleCartographie } from '@infra/outils/modeleCartographie/serviceModeleCartographie.js';
import { ServiceModèleListeDActivités } from '@infra/outils/modeleListeDActivites/serviceModeleListeDActivites.js';
import { ServiceModèleListeDesInterconnexions } from '@infra/outils/modeleListeInterconnexions/serviceModeleListeInterconnexions.js';
import { ServiceModèleListeDesPrestatairesEtFournisseurs } from '@infra/outils/modeleListePrestatairesEtFournisseurs/serviceModeleListePrestatairesEtFournisseurs.js';
import { ServiceModèleModificationMotsDePasse } from '@infra/outils/modeleModificationMotsDePasse/serviceModeleModificationMotsDePasse.js';
import { ServiceModèleRACI } from '@infra/outils/modeleRaci/serviceModeleRaci.js';
import { ServiceModèleRevueComptesUtilisateurs } from '@infra/outils/modeleRevueComptesUtilisateurs/serviceModeleRevueComptesUtilisateurs.js';
import { ServiceModèleRevueDroitsDAccès } from '@infra/outils/modeleRevueDroitsDAcces/serviceModeleRevueDroitsDAcces.js';
import { ServiceRécompensesCyberDépart } from '@infra/recompenses-cyberdepart/serviceRecompensesCyberDepart.js';

export const fauxRapporteur: Rapporteur = {
  erreur: () => {},
};

export const typstFactice = (): string => join(import.meta.dirname, './ressources/factice.typ');
export const fauxFournisseurDeChemin = {
  front: { ...fournisseurChemin.front },
  back: { ...fournisseurChemin.back },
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
  fonctionnalites: {
    espaceConnecté: () => true,
    observatoire: () => true,
  },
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
  attributionParcours: () => async () => {},
  attributionParcoursMesure: async () => {},
  publieMesureConsultée: async () => {},
};

export const fauxAdaptateurHorloge = fabriqueAdaptateurHorloge();

const entrepôtContact = new EntrepôtContactStatique();

export const configurationDeTestDuServeur: ConfigurationServeur = {
  adaptateurEnvironnement: fauxAdaptateurEnvironnement,
  rapporteur: fauxRapporteur,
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
