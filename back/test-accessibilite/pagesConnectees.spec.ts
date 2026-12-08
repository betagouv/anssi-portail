import { captureDEcran, messageDErreur, problemesDAccessibiliteDeLaPage } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';
import { seConnecte } from './connexion.js';
import { nomDeCapture } from './nomDeCapture.js';

const pages = [
  { nom: 'Tableau de bord', url: '/tableau-de-bord' },
  { nom: 'Favoris', url: '/favoris' },
  { nom: 'Ma maturité', url: '/ma-maturite' },
  { nom: 'Campagne de sensibilisation', url: '/campagne-de-sensibilisation' },
  { nom: 'Gestion des guides', url: '/gestion-guides' },
  { nom: 'Parcours complet', url: '/parcours-complet' },
  { nom: 'Module Cyberdépart', url: '/modules/1' },
  { nom: 'Module du parcours complet', url: '/modules/2' },
];

for (const { nom, url } of pages) {
  test(`La page connectée ${nom} n'a aucune violation grave d'accessibilité`, async ({ page }) => {
    await seConnecte(page);
    await page.goto(url);
    await expect(page).toHaveURL(new RegExp(`${url}$`));

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
    await captureDEcran(configurationAccessibilite, page, nomDeCapture('connectees', url));

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });
}
