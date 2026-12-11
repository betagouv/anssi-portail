import { captureDEcran, messageDErreur, problemesDAccessibiliteDeLaPage } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';
import { seConnecte } from './connexion.js';
import { donneesTestsAccessibilite } from './donneesTestsAccessibilite.js';

test.describe('Le catalogue', () => {
  test('masque la proposition de Cyberdépart au retour du premier module', async ({ page }) => {
    await seConnecte(page, donneesTestsAccessibilite.utilisateurDuCatalogue.email);
    await page.goto('/catalogue');
    await page.waitForFunction(() => sessionStorage.getItem('pageSource') === '/catalogue');
    const proposition = page.getByRole('link', { name: 'Je commence à sécuriser' });
    const documentInitial = await page.evaluateHandle(() => document);
    await proposition.click();
    await expect(page).toHaveURL(/\/modules\/1\?/);
    await page.goBack();

    await expect(page).toHaveURL('/catalogue');
    await expect(page.getByRole('heading', { level: 1, name: 'Les services et ressources cyber' })).toBeVisible();
    await expect(proposition).toHaveCount(0);
    expect(await documentInitial.evaluate((documentInitial) => documentInitial === document)).toBe(true);
  });

  test("filtré sur les ressources et services n'a aucune violation grave d'accessibilité", async ({ page }) => {
    await page.goto('/catalogue#ressourcesEtServices');
    await page.locator('label', { hasText: 'Accès libre' }).click();
    await expect(page).toHaveURL(/accessibilite=/);

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
    await captureDEcran(configurationAccessibilite, page, 'publiques/catalogue-ressources-et-services-filtre.png');

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });

  test("sans résultat de recherche n'a aucune violation grave d'accessibilité", async ({ page }) => {
    await page.goto('/catalogue#guides?q=recherche-sans-resultat');
    await expect(page.getByText('Désolé, aucun résultat trouvé')).toBeVisible();

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
    await captureDEcran(configurationAccessibilite, page, 'publiques/catalogue-sans-resultat.png');

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });
});
