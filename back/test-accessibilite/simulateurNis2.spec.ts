import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test, type Page } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

const suivant = (page: Page) => page.getByRole('button', { name: 'Suivant', exact: true });

test("Le simulateur NIS 2 n'a aucune violation grave d'accessibilité, de l'introduction au résultat", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'publiques/simulateur-nis2');

  await page.goto('/simulateur-nis2');
  await checkIntermediaire.valideEtape(page);

  await page.getByRole('button', { name: 'Débuter le test' }).click();
  await expect(suivant(page)).toBeDisabled();
  await checkIntermediaire.valideEtape(page);

  // Chemin le plus court : chaque réponse évite les étapes conditionnelles (sous-secteurs, localisation).
  const étapes: { réponds: () => Promise<void> }[] = [
    { réponds: () => page.getByText('Non', { exact: true }).click() },
    { réponds: () => page.getByText('France', { exact: true }).click() },
    { réponds: () => page.getByText('Entreprise privée ou publique', { exact: true }).click() },
    {
      réponds: async () => {
        await page.getByText('1 à 49', { exact: true }).click();
        for (const montant of await page.getByText('< 10 millions €', { exact: true }).all()) await montant.click();
      },
    },
    { réponds: () => page.getByText('Espace', { exact: true }).click() },
    { réponds: () => page.getByText(/^Exploitants d'infrastructures terrestres/).click() },
  ];

  for (const étape of étapes) {
    await étape.réponds();
    await expect(suivant(page)).toBeEnabled();
    await checkIntermediaire.valideEtape(page);
    await suivant(page).click();
  }

  await expect(suivant(page)).toBeHidden();
  await checkIntermediaire.valideEtape(page);
});
