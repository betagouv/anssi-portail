import { CheckIntermediaire } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

const réponsesDUnParticipant = (niveau: number) => ({
  'prise-en-compte-risque': niveau,
  pilotage: niveau,
  budget: niveau,
  'ressources-humaines': niveau,
  'adoption-solutions': niveau,
  posture: niveau,
});

test("La session de groupe n'a aucune violation grave d'accessibilité, de sa création aux résultats du groupe", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const checkIntermediaire = new CheckIntermediaire(configurationAccessibilite, 'publiques/session-groupe');
  await page.goto('/session-groupe');

  await page.locator('input#codeSession').fill('ABC123');
  await page.getByRole('button', { name: 'Débuter le test' }).click();
  await checkIntermediaire.valideEtape(page);

  const créationDeLaSession = page.waitForResponse(
    (réponse) => réponse.url().endsWith('/api/sessions-groupe') && réponse.request().method() === 'POST'
  );
  await page.getByRole('button', { name: 'Nouvelle session' }).click();
  const { code } = await (await créationDeLaSession).json();
  await expect(page.getByRole('dialog', { name: 'Nouvelle session de groupe' })).toBeVisible();
  await checkIntermediaire.valideEtape(page);

  // Les participants passent le test de maturité, déjà couvert par son propre scénario : on enregistre leurs
  // réponses directement.
  for (const niveau of [2, 4]) {
    const réponse = await page.request.post('/api/resultats-test', {
      data: { reponses: réponsesDUnParticipant(niveau), codeSessionGroupe: code },
    });
    expect(réponse.ok()).toBe(true);
  }

  await page.goto(`/resultats-session-groupe?code=${code}`);
  await expect(page.getByRole('link', { name: 'Les niveaux de maturité cyber' })).toBeVisible();
  await checkIntermediaire.valideEtape(page);
});
