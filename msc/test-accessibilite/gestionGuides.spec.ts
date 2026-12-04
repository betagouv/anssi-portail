import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';
import { seConnecte } from './connexion.js';
import { donneesTestsAccessibilite } from './donneesTestsAccessibilite.js';

test("La gestion des guides n'a aucune violation grave d'accessibilité, de la recherche d'un guide à l'ajout d'un document", async ({
  page,
}) => {
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'connectees/gestion-guides');
  await seConnecte(page, donneesTestsAccessibilite.utilisateurConnecte.email);

  await page.goto('/gestion-guides');
  await checkIntermediaire.valideEtape(page);

  await page.getByRole('textbox', { name: 'Identifiant du guide' }).fill('zero');
  const suggestion = page.getByRole('button', { name: 'zero-trust' });
  await expect(suggestion).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await suggestion.click();
  await expect(page.getByRole('link', { name: 'anssi-guide-zero-trust.pdf' })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  await page.locator('#document-guide').setInputFiles({
    name: 'nouveau-document.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4'),
  });
  await page.getByLabel('Nom du lien de téléchargement').fill('Télécharger la fiche');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByText("Document en cours d'ajout")).toBeVisible();
  await checkIntermediaire.valideEtape(page);
});

test("La gestion des guides sans les droits nécessaires n'a aucune violation grave d'accessibilité", async ({
  page,
}) => {
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'connectees/gestion-guides-sans-droit');
  await seConnecte(page, donneesTestsAccessibilite.utilisateurAvecFavoris.email);

  await page.goto('/gestion-guides');
  await expect(page.getByText("Vous n'avez pas les droits nécessaires")).toBeVisible();
  await checkIntermediaire.valideEtape(page);
});
