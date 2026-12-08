import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test, type Page } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';
import { seConnecte } from './connexion.js';
import { donneesTestsAccessibilite } from './donneesTestsAccessibilite.js';

const { utilisateurParcoursAllégé, utilisateurParcoursComplet, utilisateurPriseEnCompte } = donneesTestsAccessibilite;

const prendEnCompte = async (page: Page, idMesure: string) => {
  await page.goto(`/mesures/${idMesure}`);
  await page.getByRole('button', { name: 'Prendre en compte' }).click();
  await page.waitForURL(/\/modules\/1$/);
};

test("Le module Cyberdépart avec badge débloqué n'a aucune violation grave d'accessibilité", async ({ page }) => {
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'connectees/module-badge-debloque');
  await seConnecte(page, utilisateurParcoursAllégé.email);

  await page.goto('/modules/1');
  await checkIntermediaire.valideEtape(page);
});

test("Le parcours complet en cours n'a aucune violation grave d'accessibilité", async ({ page }) => {
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'connectees/parcours-complet-en-cours');
  await seConnecte(page, utilisateurParcoursComplet.email);

  await page.goto('/parcours-complet');
  await checkIntermediaire.valideEtape(page);

  await page.getByText('Liste des mesures', { exact: true }).click();
  await expect(page).toHaveURL(/#mesures$/);
  await checkIntermediaire.valideEtape(page);

  await page.goto('/modules/2');
  await checkIntermediaire.valideEtape(page);

  await page.goto('/mesures/RECENSEMENT.1');
  await checkIntermediaire.valideEtape(page);
});

test("La prise en compte des mesures jusqu'à la fin de Cyberdépart n'a aucune violation grave d'accessibilité", async ({
  page,
}) => {
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'connectees/prise-en-compte');
  await seConnecte(page, utilisateurPriseEnCompte.email);

  await page.goto('/mesures/CRISE.8');
  await checkIntermediaire.valideEtape(page);

  await prendEnCompte(page, 'CRISE.8');
  await expect(page.getByRole('dialog', { name: /vous avez pris votre Cyberdépart/ })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.getByRole('button', { name: 'Continuer ma progression' }).click();
  await expect(page.getByRole('button', { name: 'Plus tard' })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.getByRole('button', { name: 'Plus tard' }).click();
  await prendEnCompte(page, 'RECENSEMENT.1');
  await prendEnCompte(page, 'AUTH.4');
  await expect(page.getByRole('button', { name: 'Plus tard' })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.getByRole('button', { name: 'Plus tard' }).click();
  await expect(page.getByRole('dialog', { name: /Bravo/ })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.getByRole('button', { name: 'Plus tard' }).click();
  await checkIntermediaire.valideEtape(page);
});
