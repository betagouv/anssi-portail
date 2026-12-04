import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

test("Les réflexes cyber n'ont aucune violation grave d'accessibilité, du choix du scénario au score", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'publiques/reflexes-cyber');

  await page.goto('/reflexes-cyber-en-ligne/parcours');
  await expect(page.locator('[data-carte-scenario]').first()).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.locator('[data-carte-scenario]').first().click();
  await expect(page.locator('[data-carte-role]').first()).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.locator('[data-carte-role]').first().click();
  await page.getByRole('button', { name: 'Suivant', exact: true }).click();
  const lanceLaSimulation = page.getByRole('button', { name: 'Lancer la simulation' });
  await expect(lanceLaSimulation).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await lanceLaSimulation.click();
  const afficheLesActions = page.getByRole('button', { name: 'Afficher les actions' });
  const réflexes = page.getByRole('radiogroup', { name: 'Réflexes proposés' }).getByRole('radio');
  const évènementSuivant = page.getByRole('button', { name: 'Événement suivant' });
  const obtenirMonRésultat = page.getByRole('button', { name: 'Obtenir mon résultat' });

  // Le bouton n'apparaît qu'à la fin de l'animation du texte de l'événement.
  await afficheLesActions.click({ timeout: 30_000 });
  await expect(réflexes.first()).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await réflexes.first().check();
  await expect(évènementSuivant.or(obtenirMonRésultat)).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  while (await évènementSuivant.isVisible()) {
    await évènementSuivant.click();
    await afficheLesActions.click({ timeout: 30_000 });
    await réflexes.first().check();
    await expect(évènementSuivant.or(obtenirMonRésultat)).toBeVisible();
  }

  await obtenirMonRésultat.click();
  await expect(obtenirMonRésultat).toBeHidden();
  await checkIntermediaire.valideEtape(page);
});
