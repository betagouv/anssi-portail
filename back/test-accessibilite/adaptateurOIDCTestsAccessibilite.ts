import type { Request } from 'express';

import type { AdaptateurOIDC } from '@api/oidc/adaptateurOIDC.js';

// Contourne ProConnect : l'email de l'utilisateur à connecter est passé à `/oidc/apres-authentification?email=…`.
// L'ACR `eidas2` garantit un MFA, comme une vraie connexion acceptée par MSC.
export const adaptateurOIDCTestsAccessibilite: AdaptateurOIDC = {
  genereDemandeAutorisation: async () => ({ url: '/connexion', nonce: 'FAUX_NONCE', state: 'FAUX_STATE' }),
  recupereJeton: async (requete: Request) => ({
    idToken: 'FAUX_ID_TOKEN',
    accessToken: String(requete.query.email),
    sujet: 'faux-sujet',
    connexionAvecMFA: true,
    acr: 'eidas2',
  }),
  recupereInformationsUtilisateur: async (accessToken: string) => ({
    email: accessToken,
    prenom: 'Jeanne',
    nom: 'Dupont',
    siret: '13000766900018',
  }),
  genereDemandeDeconnexion: async () => ({ url: '/', state: 'FAUX_STATE' }),
};
