import { Router } from 'express';

import { HttpStatusCode } from '@anssi-portail/axios';

import { UtilisateurConnecte } from '@bus/evenements/utilisateurConnecte.js';

import { ConfigurationServeur } from '../configurationServeur.js';
import { erreurAuthentificationTropFaible } from '../erreurs.js';
import { filetRouteAsynchrone } from '../middlewares/middleware.js';
import { destinationAprèsConnexion } from '../routesPagesConnectees.js';
import { corpsVide, valideCorpsRequete } from '../zod.js';
import { garantitUnMFA } from './acr.js';

const ressourceApresAuthentificationOIDC = ({
  adaptateurEnvironnement,
  adaptateurOIDC,
  adaptateurJWT,
  entrepotUtilisateur,
  adaptateurHachage,
  busEvenements,
  pages,
}: ConfigurationServeur) => {
  const routeur = Router();
  const destinationAutorisée = destinationAprèsConnexion(pages);
  routeur.get(
    '/',
    valideCorpsRequete(corpsVide),
    filetRouteAsynchrone(async (requete, reponse) => {
      if (!requete.cookies.AgentConnectInfo) {
        reponse.sendStatus(HttpStatusCode.Unauthorized);
        return;
      }

      try {
        const { accessToken, idToken, sujet, connexionAvecMFA, acr } = await adaptateurOIDC.recupereJeton(requete);
        if (!adaptateurEnvironnement.oidc.authentificationMultiFacteursDésactivée() && !garantitUnMFA(acr)) {
          return erreurAuthentificationTropFaible(reponse);
        }
        const informationsUtilisateur = await adaptateurOIDC.recupereInformationsUtilisateur(accessToken, sujet);
        const { email } = informationsUtilisateur;

        const emailHache = adaptateurHachage.hache(email);
        const utilisateurExiste = await entrepotUtilisateur.existe(emailHache);
        const destination = destinationAutorisée(requete.cookies.AgentConnectInfo.urlRedirection);
        if (!utilisateurExiste) {
          const token = adaptateurJWT.genereToken(informationsUtilisateur);
          const paramètres = new URLSearchParams({ token });
          if (destination) paramètres.set('urlRedirection', destination);
          reponse.redirect('/creation-compte?' + paramètres);
          return;
        }

        requete.session = { ...requete.session, ...informationsUtilisateur, connexionAvecMFA };
        requete.session.token = adaptateurJWT.genereToken({ email });
        requete.session.AgentConnectIdToken = idToken;
        // Après le retour de ProConnect, une 302 ne transmettrait pas le cookie de session SameSite=Strict.
        reponse
          .type('html')
          .set('X-Robots-Tag', 'noindex, nofollow')
          .set('Refresh', '0; url=' + (destination ?? '/tableau-de-bord'))
          .send('');

        await busEvenements.publie(new UtilisateurConnecte(emailHache, connexionAvecMFA));
      } catch {
        reponse.sendStatus(HttpStatusCode.Unauthorized);
      }
    })
  );
  return routeur;
};

export { ressourceApresAuthentificationOIDC };
