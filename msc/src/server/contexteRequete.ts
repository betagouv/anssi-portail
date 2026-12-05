import type { ServerResponse } from 'node:http';
import { campagneTéléchargée } from '@api/evenements/campagneTelechargee.js';
import { apiDocumentsGuide } from '@api/guides/apiDocumentsGuide.js';
import { apiParcours } from '@api/mesures/apiParcours.js';
import { apiMiniTests } from '@api/mini-tests/apiMiniTests.js';
import { apiMaturité } from '@api/mini-tests/maturite-cyber/apiMaturite.js';
import { apiNis2 } from '@api/nis2/apiNis2.js';
import jsonwebtoken from 'jsonwebtoken';

import { HttpStatusCode, isAxiosError } from '@anssi-portail/axios';
import type { ContexteMSC } from '@anssi-portail/msc/contexte';

import { calculeStatistiques, statistiquesAccompagnement } from '@metier/statistiques.js';
import type { Utilisateur } from '@metier/utilisateur.js';

import { annuaire } from './application/annuaire/annuaire.js';
import { proConnect } from './application/authentification/proConnect.js';
import { comptes as opérationsComptes } from './application/comptes/comptes.js';
import { contenus } from './application/contenus/contenus.js';
import { favoris } from './application/favoris/favoris.js';
import { listeFinancements } from './application/financements/listeFinancements.js';
import { previsionMaintenance } from './application/maintenance/previsionMaintenance.js';
import { creeDemandeAide } from './application/mon-aide-cyber/creeDemandeAide.js';
import { chargeObservatoire } from './application/observatoire/chargeObservatoire.js';
import { outils } from './application/outils/outils.js';
import { chargeMesure, chargeModule, chargeParcoursComplet } from './application/parcours/chargeParcours.js';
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
  const nis2 = apiNis2(configuration);
  const comptes = opérationsComptes(configuration);
  const chargeSitemap = sitemap(configuration);
  const traceTéléchargement = campagneTéléchargée(configuration);
  const documentPublic = chargeDocumentPublic(configuration);
  const documentsGuide = apiDocumentsGuide(configuration);
  const créeDemandeAide = creeDemandeAide(configuration);
  const financements = listeFinancements(configuration);
  const parcours = apiParcours(configuration);
  const miniTests = apiMiniTests(configuration);
  const maturité = apiMaturité(configuration);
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
      campagneTéléchargée: async (requête) => traceTéléchargement(requête, await utilisateurAuthentifié()),
      chargeDocumentPublic: documentPublic,
      documentsGuide: {
        liste: async (id) => documentsGuide.liste(id, await utilisateurAuthentifié(), session?.connexionAvecMFA),
        ajoute: async (requête, id) =>
          documentsGuide.ajoute(requête, id, await utilisateurAuthentifié(), session?.connexionAvecMFA),
        supprime: async (requête, id, nom) =>
          documentsGuide.supprime(requête, id, nom, await utilisateurAuthentifié(), session?.connexionAvecMFA),
      },
      créeDemandeAide,
      listeFinancements: async () => financements(await utilisateurAuthentifié()),
      parcours: {
        exporteCsv: parcours.exporteCsv,
        chargeMesure: async (id) => chargeMesure(configuration.entrepotMesure, id, await utilisateurAuthentifié()),
        chargeModule: async (id) => chargeModule(configuration.entrepôtModule, id, await utilisateurAuthentifié()),
        chargeParcoursComplet: async () =>
          chargeParcoursComplet(configuration.entrepôtModule, await utilisateurAuthentifié()),
        prendEnCompte: async (requête, id) => parcours.prendEnCompte(requête, id, await utilisateurAuthentifié()),
        avisMesure: async (requête, id) => parcours.avisMesure(requête, id, await utilisateurAuthentifié()),
        avisParcours: async (requête, page) => parcours.avisParcours(requête, page, await utilisateurAuthentifié()),
        récompenses: async (format) => parcours.récompenses(format, await utilisateurAuthentifié()),
      },
      maturité: {
        ...maturité,
        dernierRésultat: async () => maturité.dernierRésultat(await utilisateurAuthentifié()),
        résultats: async () => maturité.résultats(await utilisateurAuthentifié()),
        enregistreRésultat: async (requête) => maturité.enregistreRésultat(requête, await utilisateurAuthentifié()),
        revendiqueRésultat: async (requête, id) =>
          maturité.revendiqueRésultat(requête, id, await utilisateurAuthentifié()),
      },
      miniTests: {
        ...miniTests,
        soumetRéponse: async (requête, test) => miniTests.soumetRéponse(requête, test, await utilisateurAuthentifié()),
        soumetTestExposition: async (requête) =>
          miniTests.soumetTestExposition(requête, await utilisateurAuthentifié()),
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
