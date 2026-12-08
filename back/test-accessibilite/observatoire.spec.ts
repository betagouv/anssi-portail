import { captureDEcran, messageDErreur, problemesDAccessibiliteDeLaPage } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

test("Les organisations de l'observatoire filtrées n'ont aucune violation grave d'accessibilité", async ({ page }) => {
  await page.goto('/observatoire#organisations');

  await page.getByText('Régional', { exact: true }).click();
  await page.locator('select#filtre-region').selectOption({ index: 1 });
  const tagTPE = page.getByRole('button', { name: 'TPE', exact: true });
  await tagTPE.click();
  await expect(tagTPE).toHaveAttribute('aria-pressed', 'true');

  const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
  await captureDEcran(configurationAccessibilite, page, 'publiques/observatoire-organisations-filtrees.png');

  expect(problemes.length, messageDErreur(problemes)).toBe(0);
});
