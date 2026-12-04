import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

test("Le test d'hameçonnage n'a aucune violation grave d'accessibilité, de la boîte de réception au score", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'publiques/hameconnage');

  await page.goto('/hameconnage/test');
  const mails = page.locator('button.mail');
  await expect(mails.first()).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  // Les actions existent en double (panneau bureau et panneau mobile) : on n'utilise que celles affichées.
  const voteHameçonnage = page.getByRole('button', { name: 'Hameçonnage', exact: true }).filter({ visible: true });
  const emailSuivant = page.getByRole('button', { name: 'Email suivant' }).filter({ visible: true });
  const obtenirMonRésultat = page.getByRole('button', { name: 'Obtenir mon résultat' }).filter({ visible: true });

  await mails.first().click();
  await expect(voteHameçonnage).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await voteHameçonnage.click();
  await expect(emailSuivant.or(obtenirMonRésultat)).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  while (await emailSuivant.isVisible()) {
    await emailSuivant.click();
    await voteHameçonnage.click();
    await expect(emailSuivant.or(obtenirMonRésultat)).toBeVisible();
  }

  await obtenirMonRésultat.click();
  await expect(obtenirMonRésultat).toBeHidden();
  await checkIntermediaire.valideEtape(page);
});
