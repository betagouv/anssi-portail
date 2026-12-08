import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';
import { seConnecte } from './connexion.js';

test("La création de compte n'a aucune violation grave d'accessibilité, de l'identité aux consentements", async ({
  page,
}) => {
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'connectees/creation-compte');
  // Un email inconnu après ProConnect mène à la création de compte, comme en production.
  await seConnecte(page, 'nouvel.utilisateur@mail.com');
  await expect(page).toHaveURL(/\/creation-compte\?token=/);
  await expect(page.getByRole('heading', { name: 'Votre identité' })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  const suivant = page.getByRole('button', { name: 'Suivant' });
  await suivant.click();
  await suivant.click();
  await expect(page.getByText('Veuillez saisir un domaine de spécialité.')).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.getByText('Sélectionner un domaine de spécialité').click();
  await page.getByText('Cybersécurité / SSI').click();
  await page.keyboard.press('Escape');
  await suivant.click();
  await expect(page.getByRole('button', { name: 'Valider' })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.getByRole('button', { name: 'Valider' }).click();
  await expect(
    page.getByText("Vous devez accepter les conditions générales d'utilisation pour continuer.")
  ).toBeVisible();
  await checkIntermediaire.valideEtape(page);
});
