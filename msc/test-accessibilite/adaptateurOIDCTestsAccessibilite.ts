import type { AdaptateurOIDC } from '@infra/oidc/adaptateurOIDC.js';

// Contourne ProConnect : l'email de l'utilisateur à connecter est passé à `/oidc/apres-authentification?email=…`.
// L'ACR `eidas2` garantit un MFA, comme une vraie connexion acceptée par MSC.
// Un email commençant par `sans-mfa` imite une connexion sans MFA, refusée par MSC.
// Un email commençant par `sans-siret` imite un compte ProConnect sans SIRET : l'organisation est alors saisie.
export const adaptateurOIDCTestsAccessibilite: AdaptateurOIDC = {
  genereDemandeAutorisation: async () => ({ url: '/connexion', nonce: 'FAUX_NONCE', state: 'FAUX_STATE' }),
  recupereJeton: async (url) => {
    const email = url.searchParams.get('email') ?? '';
    const connexionAvecMFA = !email.startsWith('sans-mfa');
    return {
      idToken: 'FAUX_ID_TOKEN',
      accessToken: email,
      sujet: 'faux-sujet',
      connexionAvecMFA,
      acr: connexionAvecMFA ? 'eidas2' : 'eidas1',
    };
  },
  recupereInformationsUtilisateur: async (accessToken: string) => ({
    email: accessToken,
    prenom: 'Jeanne',
    nom: 'Dupont',
    siret: accessToken.startsWith('sans-siret') ? undefined : '13000766900018',
  }),
  genereDemandeDeconnexion: async () => ({ url: '/', state: 'FAUX_STATE' }),
};
