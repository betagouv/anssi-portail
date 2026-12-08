import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

test("La demande de diagnostic n'a aucune violation grave d'accessibilité, des erreurs de saisie à la confirmation", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'publiques/demande-diagnostic');
  await page.goto('/cyberdepart/diagnostic-gratuit');

  // Le formulaire n'apparaît qu'une fois l'organisation choisie. Le faux service de recherche d'entreprise
  // propose une organisation pour n'importe quelle saisie.
  await page.locator('input#selection-id-guide').fill('13000766900018');
  await page.locator('.liste-suggestions [role="button"]').first().click();
  const envoyer = page.getByRole('button', { name: 'Envoyer ma demande' });
  await expect(envoyer).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await envoyer.click();
  await expect(page.getByText('Ce champ est obligatoire. Veuillez le cocher.').first()).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.locator('input#email').fill('contact@entreprise.fr');
  await page.getByRole('radio', { name: 'Oui', exact: true }).check({ force: true });
  await page.locator('input#emailAidant').fill('aidant@entreprise.fr');
  await page.getByRole('checkbox', { name: /J'accepte les/ }).check({ force: true });
  await checkIntermediaire.valideEtape(page);

  await envoyer.click();
  await expect(page.getByRole('heading', { name: /Votre demande a bien été envoyée/ })).toBeVisible();
  await checkIntermediaire.valideEtape(page);
});
