import { captureDEcran, messageDErreur, problemesDAccessibiliteDeLaPage } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

test.describe('Les contacts', () => {
  test("d'une région n'ont aucune violation grave d'accessibilité", async ({ page }) => {
    await page.goto('/contacts/fr-bre');
    await expect(page.getByRole('heading', { name: 'Contacts régionaux' })).toBeVisible();

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
    await captureDEcran(configurationAccessibilite, page, 'publiques/contacts-region.png');

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });

  test("d'une région et d'un secteur n'ont aucune violation grave d'accessibilité", async ({ page }) => {
    await page.goto('/contacts#?region=FR-BRE&secteur=sante');
    await expect(page.getByRole('heading', { name: 'Contacts régionaux' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Contacts sectoriels' })).toBeVisible();

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
    await captureDEcran(configurationAccessibilite, page, 'publiques/contacts-region-et-secteur.png');

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });
});
