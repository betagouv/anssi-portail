import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express, { type Express, type RequestHandler } from 'express';

import { HttpStatusCode, isAxiosError } from '@anssi-portail/axios';
import type { ContexteMSC } from '@anssi-portail/msc/contexte';
import pages from '@anssi-portail/msc/pages.json' with { type: 'json' };

import { outils } from '@metier/outils/outils.js';
import { calculeStatistiques } from '@metier/statistiques.js';
import type { Utilisateur } from '@metier/utilisateur.js';
import { sessionAuthentifiée } from '@api/adaptateurJWT.js';

import { annuaire } from '../../annuaire/annuaire.js';
import { chargeDocumentPublic } from '../../chargeDocumentPublic.js';
import type { ConfigurationServeur } from '../../configurationServeur.js';
import { campagneTéléchargée } from '../../evenements/campagneTelechargee.js';
import { apiDocumentsGuide } from '../../guides/apiDocumentsGuide.js';
import { listeFinancements } from '../../listeFinancements.js';
import { apiParcours } from '../../mesures/apiParcours.js';
import { apiMiniTests } from '../../mini-tests/apiMiniTests.js';
import { apiMaturité } from '../../mini-tests/maturite-cyber/apiMaturite.js';
import { creeDemandeAide } from '../../mon-aide-cyber/creeDemandeAide.js';
import { apiNis2 } from '../../nis2/apiNis2.js';
import { proConnect } from '../../oidc/proConnect.js';
import { apiOutils } from '../../outils/apiOutils.js';
import { previsionMaintenance } from '../../previsionMaintenance.js';
import { préparePageConnexion } from '../../ressourcePageConnexion.js';
import { corpsVide, valideCorpsRequete } from '../../zod.js';
import { apiComptes } from '../apiComptes.js';
import { chargeObservatoire } from '../chargeObservatoire.js';
import { contenus } from '../contenus.js';
import { favoris } from '../favoris.js';
import { chargeProfil } from '../profil.js';
import { cheminsPublications, publications } from '../publications.js';

const routesPostSvelteKit = [
  ...cheminsPublications,
  '/api/favoris',
  '/api/simulateur-nis2',
  '/api/resultats-test',
  '/api/sessions-groupe',
  '/api/utilisateurs',
  '/evenements/campagne-de-sensibilisation-telechargee',
  '/api/mon-aide-cyber/demandes-aide',
  '/api/avis-parcours',
];
const priseEnCompte = /^\/api\/mesures\/[^/]+\/prise-en-compte\/?$/u;
const cheminDocuments = /^\/api\/guides\/[^/]+\/documents\/?$/u;
const cheminDocument = /^\/api\/guides\/[^/]+\/documents\/[^/]+\/?$/u;
export const estDeleteSvelteKit = (chemin: string) => cheminDocument.test(chemin);
const avisArticle = /^\/api\/articles\/[^/]+\/avis\/?$/u;
const avisMesure = /^\/api\/mesures\/[^/]+\/avis\/?$/u;
export const estPutSvelteKit = (chemin: string) => cheminRésultatMaturité.test(chemin) || priseEnCompte.test(chemin);
const cheminRésultatMaturité = /^\/api\/resultats-test\/[^/]+\/?$/u;
const cheminRetourOutil = /^\/api\/outils\/retours\/[^/]+\/?$/u;
const cheminRetourMiniTest = /^\/api\/retour-mini-tests\/[^/]+\/?$/u;
const cheminRéactionMiniTest = /^\/api\/reactions-mini-tests\/[^/]+\/[^/]+\/?$/u;
const réponsesMiniTests = [
  ['/api/mini-tests/vrai-faux/reponses', cors()],
  ['/api/mini-tests/reflexes-cyber/reponses', cors({ methods: ['POST'] })],
  ['/api/mini-tests/hameconnage/reponses', cors()],
  ['/api/mini-tests/exposition/tests', cors()],
] as const;
export const estPostSvelteKit = (chemin: string) =>
  routesPostSvelteKit.includes(chemin.toLowerCase().replace(/\/+$/u, '')) ||
  réponsesMiniTests.some(([route]) => route === chemin.toLowerCase().replace(/\/+$/u, '')) ||
  avisMesure.test(chemin) ||
  avisArticle.test(chemin) ||
  cheminDocuments.test(chemin) ||
  cheminRetourOutil.test(chemin) ||
  cheminRetourMiniTest.test(chemin) ||
  cheminRéactionMiniTest.test(chemin);

const entêteProtocoleInterne = 'x-msc-proto';
process.env.PROTOCOL_HEADER ??= entêteProtocoleInterne;
// Le dépôt de PDF conserve la taille acceptée avant la migration. Les formulaires JSON ont leur propre limite.
process.env.BODY_SIZE_LIMIT ??= 'Infinity';

export const pagesDuSitemapKit = Object.entries(pages).map(([url, page]) => ({
  url,
  modifiéLe: 'modifiéLe' in page ? page.modifiéLe : undefined,
}));

export const enregistreLesAssetsKit = (app: Express) => {
  const chemin = fileURLToPath(new URL('./client/_app', import.meta.resolve('@anssi-portail/msc/handler')));
  app.use(
    '/_app',
    express.static(chemin, {
      setHeaders: (res) => res.setHeader('Cache-Control', process.env.CACHE_CONTROL_FICHIERS_STATIQUES || 'no-store'),
    })
  );
};

const canonique: RequestHandler = (req, res, next) => {
  const chemin = req.path.replace(/\/+$/u, '') || '/';
  if (req.path !== chemin) return res.redirect(308, chemin + req.originalUrl.slice(req.path.length));
  next();
};

export const délégationSvelteKit = (configuration: ConfigurationServeur) => {
  const contenusMSC = contenus(configuration);
  const favorisMSC = favoris(configuration);
  const nis2 = apiNis2(configuration);
  const comptes = apiComptes(configuration);
  const traceTéléchargement = campagneTéléchargée(configuration);
  const documentPublic = chargeDocumentPublic(configuration);
  const documentsGuide = apiDocumentsGuide(configuration);
  const créeDemandeAide = creeDemandeAide(configuration);
  const financements = listeFinancements(configuration);
  const parcours = apiParcours(configuration);
  const miniTests = apiMiniTests(configuration);
  const maturité = apiMaturité(configuration);
  const outilsMSC = apiOutils(configuration);
  const publicationsMSC = publications(configuration);
  const annuaireMSC = annuaire(configuration.adaptateurRechercheEntreprise);
  const authentifieProConnect = proConnect(configuration);
  const délègue: RequestHandler = async (req, res, next) => {
    const session = req.session;
    const authentifiée = sessionAuthentifiée(session?.token, configuration.adaptateurJWT);
    let lectureUtilisateur: Promise<Utilisateur | undefined> | undefined;
    const chercheUtilisateur = () => {
      if (!authentifiée || !session?.email) return;
      const emailHaché = configuration.adaptateurHachage.hache(session.email);
      return (lectureUtilisateur ??= configuration.entrepotUtilisateur.parEmailHache(emailHaché));
    };
    let profil: ReturnType<ContexteMSC['chargeProfilNavigation']>;

    const chargeProfilNavigation: ContexteMSC['chargeProfilNavigation'] = async () => {
      if (!authentifiée) return;
      const utilisateur = req.utilisateur ?? (await chercheUtilisateur());
      if (!utilisateur) return;
      const organisation = await utilisateur.organisation();
      return {
        prenom: utilisateur.prenom,
        nom: utilisateur.nom,
        estAgentAnssi: organisation.estAnssi(),
        codeActivite: organisation.codeActivite,
        codeRegion: await utilisateur.codeRegion(),
        parcoursSecurisation: { parcoursActuel: utilisateur.parcoursActuel() },
      };
    };

    const contexte: ContexteMSC = {
      contenus: contenusMSC,
      nis2,
      comptes,
      campagneTéléchargée: (requête) => traceTéléchargement(requête, req.utilisateur),
      chargeDocumentPublic: documentPublic,
      documentsGuide: {
        liste: (id) => documentsGuide.liste(id, req.utilisateur, session?.connexionAvecMFA),
        ajoute: (requête, id) => documentsGuide.ajoute(requête, id, req.utilisateur, session?.connexionAvecMFA),
        supprime: (requête, id, nom) =>
          documentsGuide.supprime(requête, id, nom, req.utilisateur, session?.connexionAvecMFA),
      },
      créeDemandeAide,
      listeFinancements: async () => financements(req.utilisateur ?? (await chercheUtilisateur())),
      parcours: {
        exporteCsv: parcours.exporteCsv,
        mesure: (id) => parcours.mesure(id, req.utilisateur),
        module: (id) => parcours.module(id, req.utilisateur),
        parcoursComplet: () => parcours.parcoursComplet(req.utilisateur),
        prendEnCompte: (requête, id) => parcours.prendEnCompte(requête, id, req.utilisateur),
        avisMesure: (requête, id) => parcours.avisMesure(requête, id, req.utilisateur),
        avisParcours: (requête, page) => parcours.avisParcours(requête, page, req.utilisateur),
        récompenses: (format) => parcours.récompenses(format, req.utilisateur),
      },
      maturité: {
        ...maturité,
        dernierRésultat: () => maturité.dernierRésultat(req.utilisateur),
        résultats: () => maturité.résultats(req.utilisateur),
        enregistreRésultat: (requête) => maturité.enregistreRésultat(requête, req.utilisateur),
        revendiqueRésultat: (requête, id) => maturité.revendiqueRésultat(requête, id, req.utilisateur),
      },
      miniTests: {
        ...miniTests,
        soumetRéponse: (requête, test) => miniTests.soumetRéponse(requête, test, req.utilisateur),
        soumetTestExposition: (requête) => miniTests.soumetTestExposition(requête, req.utilisateur),
        chargeRésultats: () => miniTests.chargeRésultats(req.utilisateur),
      },
      outils: {
        télécharge: (nom) => outilsMSC.télécharge(nom, req.utilisateur),
        enregistreRetour: outilsMSC.enregistreRetour,
      },
      chargeProfil: () => chargeProfil(req.utilisateur, session?.connexionAvecMFA),
      favoris: {
        liste: async () => favorisMSC.liste(req.utilisateur ?? (await chercheUtilisateur())),
        ajoute: (requête) => favorisMSC.ajoute(requête, req.utilisateur),
        retire: (id) => favorisMSC.retire(id, req.utilisateur),
        partage: favorisMSC.partage,
      },
      publications: publicationsMSC,
      annuaire: annuaireMSC,
      proConnect: {
        commenceConnexion: configuration.adaptateurOIDC.genereDemandeAutorisation,
        commenceDéconnexion: () => configuration.adaptateurOIDC.genereDemandeDeconnexion(session?.AgentConnectIdToken),
        authentifie: async (url, état) => {
          const résultat = await authentifieProConnect(url, état);
          if (résultat.type === 'session') req.session = { ...session, ...résultat.session };
          return résultat.type === 'session' ? { type: 'session' } : résultat;
        },
        fermeSession: () => {
          req.session = null;
        },
      },
      sessionAuthentifiée: authentifiée,
      chargeProfilNavigation: () => (profil ??= chargeProfilNavigation()),
      espaceConnectéActivé: configuration.adaptateurEnvironnement.fonctionnalites.espaceConnecté(),
      observatoireActivé: configuration.adaptateurEnvironnement.fonctionnalites.observatoire(),
      chargeExigencesNis2: async () => {
        const exigences = await configuration.entrepotExigence.parReferentiel('NIS2');
        return exigences.map(({ reference, contenu, objectifSecurite, thematique, entitesCible }) => ({
          reference,
          contenu,
          objectifSecurite,
          thematique,
          entitesCible,
        }));
      },
      chargeStatistiques: () => calculeStatistiques(configuration),
      chargeSantéGuides: async () =>
        configuration.serviceSanteGuides.calculeSante(await configuration.entrepotGuide.tous()),
      chargeObservatoire: chargeObservatoire(configuration.serviceObservatoire),
      chargeKitRelais: async () => {
        try {
          return await configuration.entrepôtArticle.kitRelais();
        } catch (erreur) {
          if (isAxiosError(erreur) && erreur.response?.status === HttpStatusCode.NotFound) return undefined;
          throw erreur;
        }
      },
      maintenance: previsionMaintenance(configuration.adaptateurEnvironnement),
      rapporteur: configuration.rapporteur,
      politiqueDeSécurité: String(res.getHeader('content-security-policy') ?? ''),
      statutRendu: res.statusCode,
    };
    Object.assign(req, { msc: contexte });
    req.headers[entêteProtocoleInterne] = req.protocol;
    const { handler } = await import('@anssi-portail/msc/handler');
    handler(req, res, next);
  };
  return délègue;
};

export const rendUnePageDeStatut =
  (délègue: RequestHandler, statut: HttpStatusCode.NotFound | HttpStatusCode.ServiceUnavailable): RequestHandler =>
  (requête, réponse, suite) => {
    requête.url = statut === HttpStatusCode.NotFound ? '/404.html' : '/maintenance';
    if (requête.method !== 'HEAD') requête.method = 'GET';
    réponse.status(statut);
    return délègue(requête, réponse, suite);
  };

export const enregistreConnexionSvelteKit = (app: Express, délègue: RequestHandler) => {
  app.get(
    ['/connexion', '/connexion/__data.json'],
    valideCorpsRequete(corpsVide),
    canonique,
    préparePageConnexion,
    délègue
  );
  app.get(
    /^\/oidc\/(?:connexion|deconnexion|apres-authentification|apres-deconnexion)\/?$/u,
    valideCorpsRequete(corpsVide),
    canonique,
    délègue
  );
};

export const enregistreSvelteKit = (app: Express, configuration: ConfigurationServeur, délègue: RequestHandler) => {
  const chemins = Object.keys(pages)
    .filter((page) => !['connexion', 'oidc/apres-authentification', '404.html', 'maintenance'].includes(page))
    .map((page) => '/' + page);
  const chargeAvantRendu = (chemins: string[], ...gestionnaires: RequestHandler[]) =>
    app.get(
      chemins.flatMap((chemin) => [chemin, chemin + '/__data.json']),
      valideCorpsRequete(corpsVide),
      canonique,
      configuration.middleware.verifieJWTNavigation,
      configuration.middleware.ajouteUtilisateurARequete(
        configuration.entrepotUtilisateur,
        configuration.adaptateurHachage
      ),
      ...gestionnaires,
      délègue
    );
  const { attributionParcours, attributionParcoursMesure, publieMesureConsultée } =
    configuration.gestionnairesRequêtesComplémentaires;
  chargeAvantRendu(['/modules/1'], attributionParcours('allégé'));
  chargeAvantRendu(['/parcours-complet', '/modules/:id'], attributionParcours('complet'));
  chargeAvantRendu(['/mesures/:id'], publieMesureConsultée, attributionParcoursMesure);

  // eslint-disable-next-line regles-eslint/route-sans-validation -- Les schémas sont appliqués par les handlers Kit.
  app.post(cheminsPublications, canonique, délègue);
  /* eslint-disable regles-eslint/route-sans-validation -- La demande est validée par le handler Kit. */
  app.options('/api/mon-aide-cyber/demandes-aide', canonique, cors());
  app.post('/api/mon-aide-cyber/demandes-aide', canonique, cors(), délègue);
  /* eslint-enable regles-eslint/route-sans-validation */
  // eslint-disable-next-line regles-eslint/route-sans-validation -- Le compte est validé par le handler Kit.
  app.post('/api/utilisateurs', canonique, délègue);
  // eslint-disable-next-line regles-eslint/route-sans-validation -- Le questionnaire est validé par le handler Kit.
  app.post('/api/simulateur-nis2', canonique, délègue);

  const { verifieJWT, ajouteUtilisateurARequete } = configuration.middleware;
  const ajouteUtilisateur = ajouteUtilisateurARequete(
    configuration.entrepotUtilisateur,
    configuration.adaptateurHachage
  );
  app.get(
    outils.map((outil) => '/api/outils/' + outil),
    canonique,
    verifieJWT,
    valideCorpsRequete(corpsVide),
    ajouteUtilisateur,
    délègue
  );
  // eslint-disable-next-line regles-eslint/route-sans-validation -- Le retour est validé par le handler Kit.
  app.post(cheminRetourOutil, canonique, verifieJWT, délègue);
  app.get('/api/info-mini-tests', canonique, cors(), valideCorpsRequete(corpsVide), délègue);
  app.get('/api/mini-tests/vrai-faux', canonique, cors(), valideCorpsRequete(corpsVide), délègue);
  app.get('/api/mes-mini-tests', canonique, verifieJWT, ajouteUtilisateur, valideCorpsRequete(corpsVide), délègue);
  /* eslint-disable regles-eslint/route-sans-validation -- Les schémas sont appliqués par les handlers Kit. */
  for (const [chemin, originesExternes] of réponsesMiniTests) {
    app.options(chemin, canonique, originesExternes);
    app.post(chemin, canonique, originesExternes, ajouteUtilisateur, délègue);
  }
  app.post(cheminRetourMiniTest, canonique, délègue);
  app.post(cheminRéactionMiniTest, canonique, délègue);
  app.delete(cheminRéactionMiniTest, canonique, délègue);
  /* eslint-enable regles-eslint/route-sans-validation */
  app.get(
    ['/api/resultats-test', '/api/resultats-test/dernier'],
    canonique,
    verifieJWT,
    ajouteUtilisateur,
    valideCorpsRequete(corpsVide),
    délègue
  );
  /* eslint-disable regles-eslint/route-sans-validation -- Les schémas sont appliqués par les handlers Kit. */
  app.options('/api/resultats-test', canonique, cors());
  app.post('/api/resultats-test', canonique, cors(), ajouteUtilisateur, délègue);
  app.put(cheminRésultatMaturité, canonique, verifieJWT, ajouteUtilisateur, délègue);
  app.post('/api/sessions-groupe', canonique, délègue);
  /* eslint-enable regles-eslint/route-sans-validation */
  app.get(
    [
      '/api/parcours/complet',
      '/api/cyberdepart/attestation_badge_cyberdepart.zip',
      '/api/cyberdepart/visuels_cyberdepart.zip',
      /^\/api\/(?:mesures|modules)\/[^/]+\/?$/u,
    ],
    canonique,
    verifieJWT,
    valideCorpsRequete(corpsVide),
    ajouteUtilisateur,
    délègue
  );
  app.get('/api/mesures.csv', canonique, verifieJWT, valideCorpsRequete(corpsVide), délègue);
  /* eslint-disable regles-eslint/route-sans-validation -- Les schémas sont appliqués par les handlers Kit. */
  app.put(priseEnCompte, canonique, verifieJWT, ajouteUtilisateur, délègue);
  app.post([avisMesure, '/api/avis-parcours'], canonique, verifieJWT, ajouteUtilisateur, délègue);
  /* eslint-enable regles-eslint/route-sans-validation */
  app.get('/api/financements', canonique, ajouteUtilisateur, valideCorpsRequete(corpsVide), délègue);
  // eslint-disable-next-line regles-eslint/route-sans-validation -- Le retour est validé par le handler Kit.
  app.post(avisArticle, canonique, délègue);
  app.get(cheminDocuments, canonique, verifieJWT, ajouteUtilisateur, valideCorpsRequete(corpsVide), délègue);
  /* eslint-disable regles-eslint/route-sans-validation -- Le document est validé par le handler Kit. */
  app.post(cheminDocuments, canonique, verifieJWT, ajouteUtilisateur, délègue);
  app.delete(cheminDocument, canonique, verifieJWT, ajouteUtilisateur, délègue);
  /* eslint-enable regles-eslint/route-sans-validation */
  // eslint-disable-next-line regles-eslint/route-sans-validation -- L’événement est validé par le handler Kit.
  app.post('/evenements/campagne-de-sensibilisation-telechargee', canonique, verifieJWT, ajouteUtilisateur, délègue);
  app.get('/api/profil', canonique, ajouteUtilisateur, valideCorpsRequete(corpsVide), délègue);
  app.get('/api/favoris', canonique, verifieJWT, ajouteUtilisateur, valideCorpsRequete(corpsVide), délègue);
  // eslint-disable-next-line regles-eslint/route-sans-validation -- Le corps est validé par le handler Kit.
  app.post('/api/favoris', canonique, verifieJWT, ajouteUtilisateur, délègue);
  // eslint-disable-next-line regles-eslint/route-sans-validation -- L’identifiant est validé par le handler Kit.
  app.delete(/^\/api\/favoris\/[^/]+\/?$/u, canonique, verifieJWT, ajouteUtilisateur, délègue);

  app.get(
    [
      ...chemins,
      /^\/{2,}$/u,
      '/robots.txt',
      /^\/documents-guides\/.+/u,
      /^\/(?:documents-ressources|visas)\/[^/]+\/?$/u,
      '/llms.txt',
      '/api/informations-creation-compte',
      '/api/repartition-resultats-test',
      /^\/api\/sessions-groupe\/[^/]+(?:\/resultats)?\/?$/u,
      '/api/statistiques',
      '/api/contacts',
      '/api/sante-guides',
      '/api/observatoire',
      '/api/exigences-nis2',
      '/api/exigences-nis2.csv',
      /^\/api\/favoris-partages\/[^/]+\/?$/u,
      /^\/api\/guides(?:\/[^/]+(?:\/memes-collections)?)?\/?$/u,
      /^\/api\/articles(?:\/[^/]+)?\/?$/u,
      /^\/api\/financements\/[^/]+\/?$/u,
      /^\/(?:contacts|guides|financements|conseils-cyber)\/[^/]+(?:\/__data\.json)?\/?$/u,
      /^\/api\/annuaire\/(?:regions|departements|secteurs-activite|tranches-effectif|organisations)\/?$/u,
      ...chemins.map((chemin) => `${chemin === '/' ? '' : chemin}/__data.json`),
      /^\/(?:services|ressources|favoris-partages)\/[^/]+(?:\/__data\.json)?\/?$/u,
    ],
    valideCorpsRequete(corpsVide),
    canonique,
    délègue
  );
};
