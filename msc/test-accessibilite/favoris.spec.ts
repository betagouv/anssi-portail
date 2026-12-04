import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';
import { seConnecte } from './connexion.js';
import { donneesTestsAccessibilite } from './donneesTestsAccessibilite.js';

test("Les favoris n'ont aucune violation grave d'accessibilité, de la liste vide à leur partage", async ({ page }) => {
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'connectees/favoris');
  await seConnecte(page, donneesTestsAccessibilite.utilisateurAvecFavoris.email);

  await page.goto('/favoris');
  await expect(page.getByRole('link', { name: 'Explorer le catalogue' })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.goto('/catalogue');
  const ajouteEnFavori = page.getByRole('button', { name: 'Ajouter en favori' });
  const retireLeFavori = page.getByRole('button', { name: 'Retirer le favori' });
  await ajouteEnFavori.first().click();
  await expect(retireLeFavori).toHaveCount(1);
  await ajouteEnFavori.first().click();
  await expect(retireLeFavori).toHaveCount(2);
  await checkIntermediaire.valideEtape(page);

  await page.goto('/favoris');
  await expect(page.getByRole('button', { name: 'Partager mes favoris' })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await Promise.all([
    page.waitForEvent('dialog').then((dialogue) => dialogue.accept()),
    page.getByRole('button', { name: 'Partager mes favoris' }).click(),
  ]);
  const urlPartagee = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(urlPartagee).pathname).toMatch(/^\/favoris-partages\/[^/]+$/u);
  await page.goto(urlPartagee);
  await checkIntermediaire.valideEtape(page);
});
