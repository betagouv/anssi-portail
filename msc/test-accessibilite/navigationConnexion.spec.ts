import { expect, test, type Page } from '@playwright/test';

import { ouvreSession } from './sessionNavigateur.js';

const article = '/conseils-cyber/proteger-sa-messagerie';
const campagne = '/campagne-de-sensibilisation';
const connexionPourLaCampagne = '/connexion?urlRedirection=' + encodeURIComponent(campagne);

const attendsHydratation = (page: Page) =>
  page.waitForFunction(() => sessionStorage.getItem('pageSource') === location.pathname);

const clicSansRechargement = async (page: Page, libellé: string, destination: string) => {
  const documentInitial = await page.evaluateHandle(() => document);
  await page.getByRole('link', { name: libellé, exact: true }).click();
  await expect(page).toHaveURL(destination);
  expect(await documentInitial.evaluate((documentInitial) => documentInitial === document)).toBe(true);
};

test('Une session valide permet d’ouvrir la campagne en navigation interne', async ({ context, page, baseURL }) => {
  await ouvreSession(context, baseURL!);
  await page.goto(article);
  await attendsHydratation(page);

  await clicSansRechargement(page, 'Préparer une campagne de sensibilisation', campagne);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Campagne de sensibilisation à personnaliser' })
  ).toBeVisible();
});

test('Un visiteur anonyme est invité à se connecter pour ouvrir la campagne', async ({ page }) => {
  await page.goto(article);
  await attendsHydratation(page);

  await clicSansRechargement(page, 'Préparer une campagne de sensibilisation', connexionPourLaCampagne);
  await expect(page.getByRole('heading', { name: 'Connectez-vous à MesServicesCyber' })).toBeVisible();
});

test('Une session expirée entre deux clics renvoie à la connexion puis affiche le header anonyme', async ({
  context,
  page,
  baseURL,
}) => {
  await ouvreSession(context, baseURL!);
  await page.goto(article);
  await attendsHydratation(page);
  await expect(page.getByRole('button', { name: 'Jeanne Dupont' })).toBeVisible();
  await ouvreSession(context, baseURL!, true);

  await clicSansRechargement(page, 'Préparer une campagne de sensibilisation', connexionPourLaCampagne);
  await expect(page.getByRole('heading', { name: 'Connectez-vous à MesServicesCyber' })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('pagePostConnexion'))).toBe(new URL(campagne, baseURL).href);
  expect((await context.cookies()).find(({ name }) => name === 'session')).toBeUndefined();

  await clicSansRechargement(page, 'Mentions légales', '/mentions-legales');
  const entête = page.locator('#haut-de-page');
  await expect(entête.getByRole('link', { name: 'Se connecter' })).toBeVisible();
  await expect(entête.locator('dsfr-user')).toHaveCount(0);
});

test('Le lien Se connecter efface aussi une session valide', async ({ context, page, baseURL }) => {
  await ouvreSession(context, baseURL!);
  await page.goto('/inscription');
  await attendsHydratation(page);
  expect((await context.cookies()).some(({ name }) => name === 'session')).toBe(true);

  await clicSansRechargement(page, 'Se connecter', '/connexion');
  expect((await context.cookies()).find(({ name }) => name === 'session')).toBeUndefined();

  await clicSansRechargement(page, 'Mentions légales', '/mentions-legales');
  await expect(page.locator('#haut-de-page').getByRole('link', { name: 'Se connecter' })).toBeVisible();
});
