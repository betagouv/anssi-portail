import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';
import { seConnecte } from './connexion.js';

// Image PNG d'un pixel : le logo est traité dans le navigateur, son contenu importe peu.
const logo = {
  name: 'logo.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  ),
};

test("La campagne de sensibilisation n'a aucune violation grave d'accessibilité, du choix du logo à l'aperçu", async ({
  page,
}) => {
  const checkIntermediaire = new CheckIntermediaire(
    configurationAccessibilite,
    'connectees/campagne-de-sensibilisation'
  );
  await seConnecte(page);

  await page.goto('/campagne-de-sensibilisation');
  await checkIntermediaire.valideEtape(page);

  const champLogo = page.locator('input#logo');
  await champLogo.setInputFiles({ ...logo, buffer: Buffer.alloc(2_100_000) });
  await expect(page.getByText('Le logo dépasse la taille maximale de 2 Mo')).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await champLogo.setInputFiles(logo);
  const afficheLAperçu = page.getByRole('button', { name: "Afficher l'aperçu" });
  await expect(afficheLAperçu).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await afficheLAperçu.click();
  const modale = page.getByRole('dialog', { name: 'Aperçu' });
  await expect(modale.getByRole('img')).toBeVisible({ timeout: 15_000 });
  await checkIntermediaire.valideEtape(page);

  await modale.getByRole('button', { name: 'Suivant' }).click();
  await checkIntermediaire.valideEtape(page);
});
