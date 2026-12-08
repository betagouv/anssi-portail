import { captureDEcran, messageDErreur, problemesDAccessibiliteDeLaPage } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

test.describe('Le catalogue', () => {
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
