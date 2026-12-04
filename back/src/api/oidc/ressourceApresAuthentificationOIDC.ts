import type { RequestHandler } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

import { UtilisateurConnecte } from '@bus/evenements/utilisateurConnecte.js';

import { ConfigurationServeur } from '../configurationServeur.js';
import { garantitUnMFA } from './acr.js';

export const prépareAprèsAuthentification =
  ({
    adaptateurEnvironnement,
    adaptateurOIDC,
    adaptateurJWT,
    entrepotUtilisateur,
    adaptateurHachage,
    busEvenements,
  }: ConfigurationServeur): RequestHandler =>
  async (requete, reponse, suite) => {
    if (!requete.cookies.AgentConnectInfo) {
      reponse.sendStatus(HttpStatusCode.Unauthorized);
      return;
    }

    try {
      const { accessToken, idToken, sujet, connexionAvecMFA, acr } = await adaptateurOIDC.recupereJeton(requete);
      if (!adaptateurEnvironnement.oidc.authentificationMultiFacteursDésactivée() && !garantitUnMFA(acr)) {
        reponse.status(HttpStatusCode.Forbidden);
        suite();
        return;
      }
      const informationsUtilisateur = await adaptateurOIDC.recupereInformationsUtilisateur(accessToken, sujet);
      const { email } = informationsUtilisateur;

      const emailHache = adaptateurHachage.hache(email);
      const utilisateurExiste = await entrepotUtilisateur.existe(emailHache);
      if (!utilisateurExiste) {
        const token = adaptateurJWT.genereToken(informationsUtilisateur);
        reponse.redirect(`/creation-compte?token=${token}`);
        return;
      }

      requete.session = { ...requete.session, ...informationsUtilisateur, connexionAvecMFA };
      requete.session.token = adaptateurJWT.genereToken({ email });
      requete.session.AgentConnectIdToken = idToken;
      await busEvenements.publie(new UtilisateurConnecte(emailHache, connexionAvecMFA));
      suite();
    } catch {
      reponse.sendStatus(HttpStatusCode.Unauthorized);
    }
  };
