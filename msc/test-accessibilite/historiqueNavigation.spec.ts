import { expect, test } from '@playwright/test';

test('Précédent restaure l’onglet du catalogue et Suivant rouvre la fiche du service', async ({ page }) => {
  await page.goto('/catalogue');
  await page.waitForFunction(() => sessionStorage.getItem('pageSource') === '/catalogue');
  await page.getByText('Services et outils', { exact: true }).click();
  await expect(page).toHaveURL('/catalogue#ressourcesEtServices');

  const service = page.getByRole('link', { name: "Bénéficier d'un diagnostic cyber gratuit et accompagné" });
  await service.click();
  const titreService = page.getByRole('heading', { level: 1, name: 'Le diagnostic cyber gratuit' });
  await expect(titreService).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL('/catalogue#ressourcesEtServices');
  await expect(service).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Services et outils' })).toBeChecked();

  await page.goForward();
  await expect(page).toHaveURL('/services/mon-aide-cyber');
  await expect(titreService).toBeVisible();
});

test('Précédent retrouve la région sélectionnée sur la page des contacts', async ({ page }) => {
  await page.goto('/contacts', { waitUntil: 'domcontentloaded' });
  const région = page.getByRole('combobox', { name: 'Sélectionner une région / un territoire' });
  await région.selectOption('FR-BFC');
  await expect(page).toHaveURL('/contacts#?region=FR-BFC');
  await page.getByRole('link', { name: 'Mentions légales', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mentions légales' })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL('/contacts#?region=FR-BFC');
  await expect(région).toHaveValue('FR-BFC');

  await page.goBack();
  await expect(page).toHaveURL('/contacts');
  await expect(région).toHaveValue('');
});

test('Un ancien lien de collectivité ouvre le panneau Solutions au nouveau fragment', async ({ page }) => {
  await page.goto('/collectivites#solutions&se-former');
  await expect(page).toHaveURL('/collectivites#solutions/se-former');
  await expect(page.locator('#solutions')).toBeVisible();
});
