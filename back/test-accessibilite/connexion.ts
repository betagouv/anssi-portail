import { test, type Page } from '@playwright/test';

import { donneesTestsAccessibilite } from './donneesTestsAccessibilite.js';

// Ouvre une session sans passer par ProConnect : le serveur des tests d'accessibilité accepte l'email
// passé à `/oidc/apres-authentification`, qui exige seulement la présence du cookie `AgentConnectInfo`.
export const seConnecte = async (page: Page, email = donneesTestsAccessibilite.utilisateurConnecte.email) => {
  const { baseURL } = test.info().project.use;
  await page.context().addCookies([
    {
      name: 'AgentConnectInfo',
      value: `j:${JSON.stringify({ state: 'FAUX_STATE', nonce: 'FAUX_NONCE' })}`,
      url: baseURL,
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);
  const réponse = await page.goto(`/oidc/apres-authentification?email=${encodeURIComponent(email)}`);
  if (réponse?.ok() && new URL(réponse.url()).pathname === '/oidc/apres-authentification') {
    await page.waitForURL('/tableau-de-bord');
  }
};
