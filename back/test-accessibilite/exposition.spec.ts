import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

test("Le test d'exposition n'a aucune violation grave d'accessibilité, du profil au détail d'un risque", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'publiques/exposition');

  await page.goto('/exposition');
  const évalue = page.getByRole('button', { name: 'Évaluer mon exposition' });
  await expect(évalue).toBeDisabled();
  await checkIntermediaire.valideEtape(page);

  await page.getByText('TPE / PME / ETI', { exact: true }).click();
  await page.getByLabel("Secteur d'activité").selectOption({ label: 'Commerce (en ligne ou physique)' });
  await page
    .getByRole('group', { name: /facteurs aggravants/ })
    .getByRole('checkbox')
    .first()
    .check({ force: true });
  await expect(évalue).toBeEnabled();
  await checkIntermediaire.valideEtape(page);

  await évalue.click();
  const afficheLeDétail = page.getByRole('button', { name: 'Afficher le détail' }).first();
  await expect(afficheLeDétail).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await afficheLeDétail.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await checkIntermediaire.valideEtape(page);
});
