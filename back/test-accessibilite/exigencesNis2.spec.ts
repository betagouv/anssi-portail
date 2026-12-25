import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

test("Les exigences NIS 2 n'ont aucune violation grave d'accessibilité, de la liste à la comparaison ISO", async ({
  page,
}) => {
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'publiques/exigences-nis2');

  await page.goto('/nis2');
  await page.getByRole('link', { name: 'Exigences et comparaison' }).click();
  await expect(page.locator('table#table-nis2').getByText('10.B.5-EI/EE').filter({ visible: true })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.locator('select#referentielAutre').selectOption('ISO');
  await expect(
    page.locator('table#table-comparaison-nis2').getByText('La norme ne précise pas le nombre de facteurs.')
  ).toBeVisible();
  await checkIntermediaire.valideEtape(page);
});
