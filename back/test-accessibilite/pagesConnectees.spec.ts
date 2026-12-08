import { captureDEcran, messageDErreur, problemesDAccessibiliteDeLaPage } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';
import { seConnecte } from './connexion.js';
import { nomDeCapture } from './nomDeCapture.js';

const pages = [
  { nom: 'Ma maturité', url: '/ma-maturite' },
  { nom: 'Parcours complet', url: '/parcours-complet' },
  { nom: 'Module Cyberdépart', url: '/modules/1' },
  { nom: 'Module du parcours complet', url: '/modules/2' },
  { nom: 'Mesure avec procédures, liens et plusieurs exigences NIS 2', url: '/mesures/AUTH.4' },
  { nom: 'Mesure avec boîte à outils personnalisée', url: '/mesures/RECENSEMENT.1' },
  { nom: 'Mesure avec procédure', url: '/mesures/INCIDENT.3' },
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

const mesures = ['AUTH.4', 'RECENSEMENT.1', 'INCIDENT.3'];

for (const idMesure of mesures) {
  test(`La boîte à outils de la mesure ${idMesure} n'a aucune violation grave d'accessibilité`, async ({ page }) => {
    await seConnecte(page);
    await page.goto(`/mesures/${idMesure}`);
    const ongletBoiteAOutils = page.getByRole('tab', { name: 'Boîte à outils' });
    await ongletBoiteAOutils.click();
    await expect(ongletBoiteAOutils).toHaveAttribute('aria-selected', 'true');

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
    await captureDEcran(
      configurationAccessibilite,
      page,
      nomDeCapture('connectees', `/mesures/${idMesure}/boite-a-outils`)
    );

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });
}
