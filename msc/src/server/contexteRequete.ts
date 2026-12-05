import type { ServerResponse } from 'node:http';
import jsonwebtoken from 'jsonwebtoken';

import { HttpStatusCode, isAxiosError } from '@anssi-portail/axios';
import type { ContexteMSC } from '@anssi-portail/msc/contexte';

import { calculeStatistiques, statistiquesAccompagnement } from '@metier/statistiques.js';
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
    const vérifieJeton = () => {
      if (!session?.token) return 'absente';
      try {
        configuration.adaptateurJWT.decode(session.token);
        return 'authentifiée';
      } catch (erreur) {
        return erreur instanceof TokenExpiredError ? 'expirée' : 'invalide';
      }
    };
    let étatSession = vérifieJeton();
    let lectureUtilisateur: Promise<Utilisateur | undefined> | undefined;
    const utilisateurAuthentifié = () => {
      if (étatSession !== 'authentifiée' || !session?.email) return;
      return (lectureUtilisateur ??= configuration.entrepotUtilisateur.parEmailHache(
        configuration.adaptateurHachage.hache(session.email)
      ));
    };
    let profil: ReturnType<ContexteMSC['chargeProfilNavigation']> | undefined;

    const oublieSession = () => {
      étatSession = 'absente';
      lectureUtilisateur = undefined;
      profil = undefined;
    };
    const effaceSession = () => {
      detruisSession(req, res);
      oublieSession();
    };

    const chargeProfilNavigation: ContexteMSC['chargeProfilNavigation'] = async () => {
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

    return {
      contenus: contenusMSC,
      prépareConnexion: effaceSession,
      consulteParcours: async (url, id) => {
        const chemin = url.pathname;
        const mesure = chemin.startsWith('/mesures/') && id;
        const module = chemin.startsWith('/modules/') || chemin === '/parcours-complet';
        if (!mesure && !module) return;
        const utilisateurCourant = await utilisateurAuthentifié();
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
      vérifieSessionFacultative: () => {
        if (étatSession === 'expirée') effaceSession();
        if (étatSession === 'invalide') return new Response('Unauthorized', { status: 401 });
      },
      nis2,
      comptes,
      chargeSitemap,
      campagneTéléchargée: async (avecLogo) => traceTéléchargement(avecLogo, await utilisateurAuthentifié()),
      chargeDocumentPublic: documentPublic,
      documentsGuide: {
        ...gestionDocuments,
        autorisé: async () =>
          !!session?.connexionAvecMFA && !!(await utilisateurAuthentifié())?.peutManipulerLesDocumentsDUnGuide(),
      },
      créeDemandeAide,
      listeFinancements: async () => financements(await utilisateurAuthentifié()),
      parcours: {
        exporteCsv: parcours.exporteCsv,
        chargeMesure: async (id) => chargeMesure(configuration.entrepotMesure, id, await utilisateurAuthentifié()),
        chargeModule: async (id) => chargeModule(configuration.entrepôtModule, id, await utilisateurAuthentifié()),
        chargeParcoursComplet: async () =>
          chargeParcoursComplet(configuration.entrepôtModule, await utilisateurAuthentifié()),
        prendEnCompte: async (id) => parcours.prendEnCompte(id, await utilisateurAuthentifié()),
        avisMesure: async (id, retour, commentaire) =>
          parcours.avisMesure(id, retour, commentaire, await utilisateurAuthentifié()),
        avisParcours: async (saisie, page) => parcours.avisParcours(saisie, page, await utilisateurAuthentifié()),
        récompenses: async (format) => parcours.récompenses(format, await utilisateurAuthentifié()),
      },
      maturité: {
        ...maturité,
        dernierRésultat: async () => maturité.dernierRésultat(await utilisateurAuthentifié()),
        résultats: async () => maturité.résultats(await utilisateurAuthentifié()),
        enregistreRésultat: async (saisie) => maturité.enregistreRésultat(saisie, await utilisateurAuthentifié()),
        revendiqueRésultat: async (id) => maturité.revendiqueRésultat(id, await utilisateurAuthentifié()),
      },
      miniTests: {
        ...miniTests,
        soumetRéponseVraiFaux: async (saisie) =>
          miniTests.soumetRéponseVraiFaux(saisie, await utilisateurAuthentifié()),
        soumetRéponseRéflexesCyber: async (saisie) =>
          miniTests.soumetRéponseRéflexesCyber(saisie, await utilisateurAuthentifié()),
        soumetRéponseHameçonnage: async (saisie) =>
          miniTests.soumetRéponseHameçonnage(saisie, await utilisateurAuthentifié()),
        soumetTestExposition: async (saisie) => miniTests.soumetTestExposition(saisie, await utilisateurAuthentifié()),
        chargeRésultats: async () => miniTests.chargeRésultats(await utilisateurAuthentifié()),
      },
      outils: {
        télécharge: async (nom) => outilsMSC.télécharge(nom, await utilisateurAuthentifié()),
        enregistreRetour: outilsMSC.enregistreRetour,
      },
      chargeProfil: async () => chargeProfil(await utilisateurAuthentifié(), session?.connexionAvecMFA),
      favoris: {
        liste: async () => favorisMSC.liste(await utilisateurAuthentifié()),
        ajoute: async (idItemCyber) => favorisMSC.ajoute(idItemCyber, await utilisateurAuthentifié()),
        retire: async (id) => favorisMSC.retire(id, await utilisateurAuthentifié()),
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
          oublieSession();
        },
      },
      sessionAuthentifiée: () => étatSession === 'authentifiée',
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
      chargeStatistiquesAccompagnement: () => statistiquesAccompagnement(configuration),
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
  };
};
