import { captureDEcran, messageDErreur, problemesDAccessibiliteDeLaPage } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';
import { seConnecte } from './connexion.js';

test.describe("Les pages d'erreur", () => {
  test("de page introuvable n'a aucune violation grave d'accessibilité", async ({ page }) => {
    await page.goto('/page-inexistante');

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page, { statutAttendu: 404 });
    await captureDEcran(configurationAccessibilite, page, 'publiques/erreur-404.png');

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });

  test("de permissions insuffisantes n'a aucune violation grave d'accessibilité", async ({ page }) => {
    await seConnecte(page, 'sans-mfa@mail.com');
    await expect(page).toHaveURL(/\/oidc\/apres-authentification/);

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page, { statutAttendu: 403 });
    await captureDEcran(configurationAccessibilite, page, 'publiques/erreur-403-permissions-insuffisantes.png');

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });
});
