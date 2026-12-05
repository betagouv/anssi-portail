import { expect, test } from '@playwright/test';

import { donneesTestsAccessibilite } from './donneesTestsAccessibilite.js';
import { ouvreSession } from './sessionNavigateur.js';

test('Le retour depuis ProConnect ouvre l’espace connecté sans rafraîchissement', async ({ page, baseURL }) => {
  await page.request.get('/oidc/connexion', { maxRedirects: 0 });
  const retour = new URL('/oidc/apres-authentification', baseURL);
  retour.searchParams.set('email', donneesTestsAccessibilite.utilisateurConnecte.email);
  const fournisseur = 'https://proconnect.test/';
  await page.route(fournisseur, (route) =>
    route.fulfill({ contentType: 'text/html', body: `<a href="${retour.href}">Continuer</a>` })
  );
  await page.goto(fournisseur);
  await page.getByRole('link', { name: 'Continuer' }).click();
  await expect(page).toHaveURL(
    (url) => url.origin === baseURL && ['/tableau-de-bord', '/parcours-securisation'].includes(url.pathname)
  );
  await expect(page.getByRole('button', { name: 'Jeanne Dupont' })).toBeVisible();
});

test('Sans session, la page après authentification ramène à la connexion', async ({ page }) => {
  await page.goto('/apres-authentification');
  await expect(page).toHaveURL('/connexion');
});

test('La redirection après connexion conserve la destination, sa provenance et la campagne', async ({
  context,
  page,
  baseURL,
}) => {
  await ouvreSession(context, baseURL!);
  await page.addInitScript(() => {
    sessionStorage.setItem('pagePostConnexion', '/campagne-de-sensibilisation');
    sessionStorage.setItem('pageSource', '/catalogue');
    sessionStorage.setItem('campagne', 'sensibilisation');
  });
  await page.goto('/apres-authentification');
  await expect(page).toHaveURL('/campagne-de-sensibilisation?pageSource=%2Fcatalogue&campagne=sensibilisation');
  await expect(page.getByRole('button', { name: 'Jeanne Dupont' })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('pagePostConnexion'))).toBeNull();
});

test('Une destination externe ramène l’utilisateur connecté vers son parcours', async ({ context, page, baseURL }) => {
  await ouvreSession(context, baseURL!);
  await page.addInitScript(() => sessionStorage.setItem('pagePostConnexion', 'https://exemple.invalid'));
  await page.goto('/apres-authentification');
  await expect(page).toHaveURL(
    (url) => url.origin === baseURL && ['/tableau-de-bord', '/parcours-securisation'].includes(url.pathname)
  );
  await expect(page.getByRole('button', { name: 'Jeanne Dupont' })).toBeVisible();
});
