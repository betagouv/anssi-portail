import type { ServerResponse } from 'node:http';
import jsonwebtoken from 'jsonwebtoken';

import { HttpStatusCode, isAxiosError } from '@anssi-portail/axios';
import type { ContexteMSC } from '@anssi-portail/msc/contexte';

import { calculeStatistiques } from '@metier/statistiques.js';
import type { Utilisateur } from '@metier/utilisateur.js';

import { annuaire } from './application/annuaire/annuaire.js';
import { proConnect } from './application/authentification/proConnect.js';
import { comptes as opérationsComptes } from './application/comptes/comptes.js';
import { contenus } from './application/contenus/contenus.js';
import { campagneTéléchargée } from './application/evenements/campagneTelechargee.js';
import { favoris } from './application/favoris/favoris.js';
import { listeFinancements } from './application/financements/listeFinancements.js';
import { documentsGuide } from './application/guides/documentsGuide.js';
import { previsionMaintenance } from './application/maintenance/previsionMaintenance.js';
import { opérationsMaturité } from './application/mini-tests/maturite.js';
import { opérationsMiniTests } from './application/mini-tests/operationsMiniTests.js';
import { creeDemandeAide } from './application/mon-aide-cyber/creeDemandeAide.js';
import { opérationsNis2 } from './application/nis2/nis2.js';
import { chargeObservatoire } from './application/observatoire/chargeObservatoire.js';
import { outils } from './application/outils/outils.js';
import { chargeMesure, chargeModule, chargeParcoursComplet } from './application/parcours/chargeParcours.js';
import { opérationsParcours } from './application/parcours/operationsParcours.js';
import { publications } from './application/publications/publications.js';
import { sitemap } from './application/sitemap/chargeSitemap.js';
import { chargeProfil } from './application/utilisateurs/chargeProfil.js';
import type { ConfigurationServeur } from './configurationServeur.js';
import { chargeDocumentPublic } from './http/documentPublic.js';
import type { RequêteMSC } from './http/requete.js';
import { detruisSession } from './http/session.js';

const { TokenExpiredError } = jsonwebtoken;

export const initialiseContexteRequête = (configuration: ConfigurationServeur) => {
  const contenusMSC = contenus(configuration);
  const favorisMSC = favoris(configuration);
  const nis2 = opérationsNis2(configuration);
  const comptes = opérationsComptes(configuration);
  const chargeSitemap = sitemap(configuration);
  const traceTéléchargement = campagneTéléchargée(configuration);
  const documentPublic = chargeDocumentPublic(configuration);
  const gestionDocuments = documentsGuide(configuration);
  const créeDemandeAide = creeDemandeAide(configuration);
  const financements = listeFinancements(configuration);
  const parcours = opérationsParcours(configuration);
  const miniTests = opérationsMiniTests(configuration);
  const maturité = opérationsMaturité(configuration);
  const outilsMSC = outils(configuration);
  const publicationsMSC = publications(configuration);
  const annuaireMSC = annuaire(configuration.adaptateurRechercheEntreprise);
  const authentifieProConnect = proConnect(configuration);

  return (req: RequêteMSC, res: ServerResponse, statutRendu: number): ContexteMSC => {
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
    let utilisateurCourant: Utilisateur | undefined;
    let lectureUtilisateur: Promise<Utilisateur | undefined> | undefined;
    const chercheUtilisateur = () => {
      if (!session?.email) return;
      const emailHaché = configuration.adaptateurHachage.hache(session.email);
      return (lectureUtilisateur ??= configuration.entrepotUtilisateur.parEmailHache(emailHaché));
    };
    const utilisateurAuthentifié = () => utilisateurCourant ?? (authentifiée ? chercheUtilisateur() : undefined);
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
      const utilisateur = await utilisateurAuthentifié();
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
      prépareConnexion: () => {
        detruisSession(req, res);
        authentifiée = false;
        contexte.sessionAuthentifiée = false;
        utilisateurCourant = undefined;
        lectureUtilisateur = undefined;
      },
      consulteParcours: async (url, id) => {
        const chemin = url.pathname;
        const mesure = chemin.startsWith('/mesures/') && id;
        const module = chemin.startsWith('/modules/') || chemin === '/parcours-complet';
        if (!mesure && !module) return;
        utilisateurCourant ??= await chercheUtilisateur();
        if (!utilisateurCourant) return new Response('Internal Server Error', { status: 500 });

        const { attributionParcours, attributionParcoursMesure, publieMesureConsultée } =
          configuration.gestionnairesRequêtesComplémentaires;
        if (mesure) {
          await publieMesureConsultée(mesure, utilisateurCourant);
          await attributionParcoursMesure(mesure, url, utilisateurCourant);
        } else {
          await attributionParcours(chemin === '/modules/1' ? 'allégé' : 'complet')(url, utilisateurCourant);
        }
      },
      chargeUtilisateurAPI,
      nis2,
      comptes,
      chargeSitemap,
      campagneTéléchargée: (avecLogo) => traceTéléchargement(avecLogo, utilisateurCourant),
      chargeDocumentPublic: documentPublic,
      documentsGuide: {
        ...gestionDocuments,
        autorisé: async () =>
          !!session?.connexionAvecMFA && !!(await utilisateurAuthentifié())?.peutManipulerLesDocumentsDUnGuide(),
      },
      créeDemandeAide,
      listeFinancements: async () => financements(await utilisateurAuthentifié()),
      parcours: {
        dernièreMesurePriseEnCompte: async () => (await utilisateurAuthentifié())?.mesuresPrisesEnCompte.at(-1)?.id,
        exporteCsv: parcours.exporteCsv,
        chargeMesure: async (id) => chargeMesure(configuration.entrepotMesure, id, await utilisateurAuthentifié()),
        chargeModule: async (id) => chargeModule(configuration.entrepôtModule, id, await utilisateurAuthentifié()),
        chargeParcoursComplet: async () =>
          chargeParcoursComplet(configuration.entrepôtModule, await utilisateurAuthentifié()),
        prendEnCompte: (id) => parcours.prendEnCompte(id, utilisateurCourant),
        avisMesure: (id, retour, commentaire) => parcours.avisMesure(id, retour, commentaire, utilisateurCourant),
        avisParcours: (saisie, page) => parcours.avisParcours(saisie, page, utilisateurCourant),
        récompenses: (format) => parcours.récompenses(format, utilisateurCourant),
      },
      maturité: {
        ...maturité,
        dernierRésultat: async () => maturité.dernierRésultat(await utilisateurAuthentifié()),
        résultats: () => maturité.résultats(utilisateurCourant),
        enregistreRésultat: (saisie) => maturité.enregistreRésultat(saisie, utilisateurCourant),
        revendiqueRésultat: (id) => maturité.revendiqueRésultat(id, utilisateurCourant),
      },
      miniTests: {
        ...miniTests,
        soumetRéponseVraiFaux: (saisie) => miniTests.soumetRéponseVraiFaux(saisie, utilisateurCourant),
        soumetRéponseRéflexesCyber: (saisie) => miniTests.soumetRéponseRéflexesCyber(saisie, utilisateurCourant),
        soumetRéponseHameçonnage: (saisie) => miniTests.soumetRéponseHameçonnage(saisie, utilisateurCourant),
        soumetTestExposition: (saisie) => miniTests.soumetTestExposition(saisie, utilisateurCourant),
        chargeRésultats: async () => miniTests.chargeRésultats(await utilisateurAuthentifié()),
      },
      outils: {
        télécharge: (nom) => outilsMSC.télécharge(nom, utilisateurCourant),
        enregistreRetour: outilsMSC.enregistreRetour,
      },
      chargeProfil: async () => chargeProfil(await utilisateurAuthentifié(), session?.connexionAvecMFA),
      favoris: {
        liste: async () => favorisMSC.liste(await utilisateurAuthentifié()),
        ajoute: (idItemCyber) => favorisMSC.ajoute(idItemCyber, utilisateurCourant),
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
      statutRendu,
    };
    return contexte;
  };
};
