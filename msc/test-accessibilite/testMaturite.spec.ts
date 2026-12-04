import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

const NOMBRE_DE_QUESTIONS = 6;

test("Le test de maturité n'a aucune violation grave d'accessibilité, de l'introduction aux résultats", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'publiques/test-maturite');

  await page.goto('/test-maturite');
  await checkIntermediaire.valideEtape(page);

  await page.getByRole('button', { name: 'Débuter le test' }).click();
  await expect(page.getByRole('button', { name: 'Question suivante' })).toBeDisabled();
  await checkIntermediaire.valideEtape(page);

  for (let question = 1; question <= NOMBRE_DE_QUESTIONS; question++) {
    await page.getByText(/^3\. /).click();
    await expect(page.getByRole('button', { name: 'Question suivante' })).toBeEnabled();
    if (question === 1) await checkIntermediaire.valideEtape(page);
    await page.getByRole('button', { name: 'Question suivante' }).click();
  }

  await expect(page.getByRole('button', { name: 'Obtenir mon résultat' })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.getByLabel(/secteur d’activité de votre organisation/).selectOption({ index: 1 });
  await page.getByLabel(/région ou quel territoire/).selectOption({ index: 1 });
  await page.getByLabel(/taille de votre organisation/).selectOption({ index: 1 });
  await page.getByRole('button', { name: 'Obtenir mon résultat' }).click();
  await expect(page.getByRole('button', { name: 'Obtenir mon résultat' })).toBeHidden();
  await checkIntermediaire.valideEtape(page);
});
