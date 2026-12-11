import { UtilisateurConnecte } from '@bus/evenements/utilisateurConnecte.js';

import type { ConfigurationServeur } from '../../configurationServeur.js';
import { garantitUnMFA } from '../../infra/oidc/acr.js';
import type { AdaptateurOIDC } from '../../infra/oidc/adaptateurOIDC.js';

export const proConnect =
  ({
    adaptateurEnvironnement,
    adaptateurOIDC,
    adaptateurJWT,
    entrepotUtilisateur,
    adaptateurHachage,
    busEvenements,
  }: ConfigurationServeur) =>
  async (url: URL, état: Parameters<AdaptateurOIDC['recupereJeton']>[1]) => {
    try {
      const { accessToken, idToken, sujet, connexionAvecMFA, acr } = await adaptateurOIDC.recupereJeton(url, état);
      if (!adaptateurEnvironnement.oidc.authentificationMultiFacteursDésactivée() && !garantitUnMFA(acr)) {
        return { type: 'mfa-insuffisante' } as const;
      }

      const informations = await adaptateurOIDC.recupereInformationsUtilisateur(accessToken, sujet);
      const { email } = informations;
      const emailHaché = adaptateurHachage.hache(email);
      if (!(await entrepotUtilisateur.existe(emailHaché))) {
        return { type: 'création-compte', token: adaptateurJWT.genereToken(informations) } as const;
      }

      const session = {
        ...informations,
        connexionAvecMFA,
        token: adaptateurJWT.genereToken({ email }),
        AgentConnectIdToken: idToken,
      };
      await busEvenements.publie(new UtilisateurConnecte(emailHaché, connexionAvecMFA));
      return { type: 'session', session } as const;
    } catch {
      return { type: 'refusée' } as const;
    }
  };
