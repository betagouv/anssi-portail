import { captureDEcran, messageDErreur, problemesDAccessibiliteDeLaPage } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

test.use({ viewport: { width: 375, height: 812 } });

test.describe('En mobile', () => {
  test("le menu burger n'a aucune violation grave d'accessibilité", async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Fermer' }).first()).toBeVisible();

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
    await captureDEcran(configurationAccessibilite, page, 'mobile/menu.png');

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });

  for (const { nom, url } of [
    { nom: 'Catalogue', url: '/catalogue' },
    { nom: 'Financements', url: '/financements' },
    { nom: 'Contacts', url: '/contacts' },
  ]) {
    test(`les filtres de la page ${nom} n'ont aucune violation grave d'accessibilité`, async ({ page }) => {
      await page.goto(url);
      const filtres = page.locator('details', { has: page.locator('summary', { hasText: 'Filtres' }) });
      await filtres.locator('summary').click();
      await expect(filtres).toHaveAttribute('open', '');

      const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
      await captureDEcran(configurationAccessibilite, page, `mobile/filtres${url.replaceAll('/', '-')}.png`);

      expect(problemes.length, messageDErreur(problemes)).toBe(0);
    });
  }
});
