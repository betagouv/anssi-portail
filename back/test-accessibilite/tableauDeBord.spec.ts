import { captureDEcran, messageDErreur, problemesDAccessibiliteDeLaPage } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';
import { seConnecte } from './connexion.js';
import { donneesTestsAccessibilite } from './donneesTestsAccessibilite.js';

const { utilisateurConnecte, utilisateurParcoursAllégé, utilisateurParcoursComplet } = donneesTestsAccessibilite;

const variantes = [
  { nom: 'sans parcours', capture: 'sans-parcours', utilisateur: utilisateurConnecte },
  {
    nom: 'en parcours allégé, avec favoris et mini-tests',
    capture: 'parcours-allege',
    utilisateur: utilisateurParcoursAllégé,
  },
  { nom: 'en parcours complet', capture: 'parcours-complet', utilisateur: utilisateurParcoursComplet },
];

for (const { nom, capture, utilisateur } of variantes) {
  test(`Le tableau de bord ${nom} n'a aucune violation grave d'accessibilité`, async ({ page }) => {
    await seConnecte(page, utilisateur.email);
    await page.goto('/tableau-de-bord');
    await expect(page).toHaveURL(/\/tableau-de-bord$/);

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
    await captureDEcran(configurationAccessibilite, page, `connectees/tableau-de-bord-${capture}.png`);

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });
}
