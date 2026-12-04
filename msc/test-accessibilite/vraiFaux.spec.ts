import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

test("Le Vrai / faux n'a aucune violation grave d'accessibilité, de la première question au score", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'publiques/vrai-faux');

  await page.goto('/vrai-faux/quiz');
  const voteFaux = page.getByRole('button', { name: 'Faux', exact: true });
  await expect(voteFaux).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await voteFaux.click();
  const suivant = page.getByRole('button', { name: 'Suivant' });
  const obtenirMonScore = page.getByRole('button', { name: 'Obtenir mon score' });
  await expect(suivant.or(obtenirMonScore)).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  while (await suivant.isVisible()) {
    await suivant.click();
    await voteFaux.click();
    await expect(suivant.or(obtenirMonScore)).toBeVisible();
  }

  await obtenirMonScore.click();
  await expect(obtenirMonScore).toBeHidden();
  await checkIntermediaire.valideEtape(page);
});
