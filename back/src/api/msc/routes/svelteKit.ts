import { fileURLToPath } from 'node:url';
import express, { type Express, type RequestHandler } from 'express';
import jsonwebtoken from 'jsonwebtoken';

import { HttpStatusCode, isAxiosError } from '@anssi-portail/axios';
import type { ContexteMSC } from '@anssi-portail/msc/contexte';

import { calculeStatistiques } from '@metier/statistiques.js';
import type { Utilisateur } from '@metier/utilisateur.js';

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
import { detruisSession } from '../../session.js';
import { sitemap } from '../../sitemap.js';
import { corpsVide, valideCorpsRequete } from '../../zod.js';
import { apiComptes } from '../apiComptes.js';
import { chargeObservatoire } from '../chargeObservatoire.js';
import { contenus } from '../contenus.js';
import { favoris } from '../favoris.js';
import { chargeProfil } from '../profil.js';
import { publications } from '../publications.js';

const { TokenExpiredError } = jsonwebtoken;

const entêteProtocoleInterne = 'x-msc-proto';
process.env.PROTOCOL_HEADER ??= entêteProtocoleInterne;
// Le dépôt de PDF conserve la taille acceptée avant la migration. Les formulaires JSON ont leur propre limite.
process.env.BODY_SIZE_LIMIT ??= 'Infinity';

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
  const chargeSitemap = sitemap(configuration);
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
    if (/^\/{2,}$/u.test(req.path)) {
      res.redirect(308, '/' + req.originalUrl.slice(req.path.length));
      return;
    }
    const session = req.session;
    let authentifiée = false;
    let erreurSession: unknown;
    if (session?.token) {
      try {
        configuration.adaptateurJWT.decode(session.token);
        authentifiée = true;
      } catch (erreur) {
        erreurSession = erreur;
      }
    }
    let utilisateurCourant = req.utilisateur;
    let lectureUtilisateur: Promise<Utilisateur | undefined> | undefined;
    const chercheUtilisateur = () => {
      if (!session?.email) return;
      const emailHaché = configuration.adaptateurHachage.hache(session.email);
      return (lectureUtilisateur ??= configuration.entrepotUtilisateur.parEmailHache(emailHaché));
    };
    const chargeUtilisateurAPI = async () => {
      if (!session?.token) return;
      if (erreurSession instanceof TokenExpiredError) {
        detruisSession(req, res);
        return;
      }
      if (!authentifiée) return new Response('Unauthorized', { status: 401 });
      try {
        utilisateurCourant ??= await chercheUtilisateur();
      } catch {
        return new Response('Internal Server Error', { status: 500 });
      }
    };
    let profil: ReturnType<ContexteMSC['chargeProfilNavigation']>;

    const chargeProfilNavigation: ContexteMSC['chargeProfilNavigation'] = async () => {
      if (!authentifiée) return;
      const utilisateur = utilisateurCourant ?? (await chercheUtilisateur());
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
      chargeUtilisateurAPI,
      nis2,
      comptes,
      chargeSitemap,
      campagneTéléchargée: (requête) => traceTéléchargement(requête, utilisateurCourant),
      chargeDocumentPublic: documentPublic,
      documentsGuide: {
        liste: (id) => documentsGuide.liste(id, utilisateurCourant, session?.connexionAvecMFA),
        ajoute: (requête, id) => documentsGuide.ajoute(requête, id, utilisateurCourant, session?.connexionAvecMFA),
        supprime: (requête, id, nom) =>
          documentsGuide.supprime(requête, id, nom, utilisateurCourant, session?.connexionAvecMFA),
      },
      créeDemandeAide,
      listeFinancements: async () =>
        financements(utilisateurCourant ?? (authentifiée ? await chercheUtilisateur() : undefined)),
      parcours: {
        exporteCsv: parcours.exporteCsv,
        mesure: (id) => parcours.mesure(id, utilisateurCourant),
        module: (id) => parcours.module(id, utilisateurCourant),
        parcoursComplet: () => parcours.parcoursComplet(utilisateurCourant),
        prendEnCompte: (requête, id) => parcours.prendEnCompte(requête, id, utilisateurCourant),
        avisMesure: (requête, id) => parcours.avisMesure(requête, id, utilisateurCourant),
        avisParcours: (requête, page) => parcours.avisParcours(requête, page, utilisateurCourant),
        récompenses: (format) => parcours.récompenses(format, utilisateurCourant),
      },
      maturité: {
        ...maturité,
        dernierRésultat: () => maturité.dernierRésultat(utilisateurCourant),
        résultats: () => maturité.résultats(utilisateurCourant),
        enregistreRésultat: (requête) => maturité.enregistreRésultat(requête, utilisateurCourant),
        revendiqueRésultat: (requête, id) => maturité.revendiqueRésultat(requête, id, utilisateurCourant),
      },
      miniTests: {
        ...miniTests,
        soumetRéponse: (requête, test) => miniTests.soumetRéponse(requête, test, utilisateurCourant),
        soumetTestExposition: (requête) => miniTests.soumetTestExposition(requête, utilisateurCourant),
        chargeRésultats: () => miniTests.chargeRésultats(utilisateurCourant),
      },
      outils: {
        télécharge: (nom) => outilsMSC.télécharge(nom, utilisateurCourant),
        enregistreRetour: outilsMSC.enregistreRetour,
      },
      chargeProfil: () => chargeProfil(utilisateurCourant, session?.connexionAvecMFA),
      favoris: {
        liste: async () =>
          favorisMSC.liste(utilisateurCourant ?? (authentifiée ? await chercheUtilisateur() : undefined)),
        ajoute: (requête) => favorisMSC.ajoute(requête, utilisateurCourant),
        retire: (id) => favorisMSC.retire(id, utilisateurCourant),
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

  app.use(délègue);
};
