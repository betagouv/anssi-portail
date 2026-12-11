import { captureDEcran, messageDErreur, problemesDAccessibiliteDeLaPage } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';
import { nomDeCapture } from './nomDeCapture.js';

const pages = [
  { nom: 'Accueil', url: '/' },
  { nom: 'Catalogue', url: '/catalogue' },
  { nom: 'À propos', url: '/a-propos' },
  { nom: 'Mentions légales', url: '/mentions-legales' },
  { nom: 'Confidentialité', url: '/confidentialite' },
  { nom: 'CGU', url: '/cgu' },
  { nom: 'Accessibilité', url: '/accessibilite' },
  { nom: 'Sécurité', url: '/securite' },
  { nom: 'Statistiques', url: '/statistiques' },
  { nom: 'Inscription', url: '/inscription' },
  { nom: 'Connexion', url: '/connexion' },
  { nom: 'Observatoire / menace', url: '/observatoire#menace-cyber' },
  { nom: 'Observatoire / organisations', url: '/observatoire#organisations' },
  { nom: 'Observatoire / projets', url: '/observatoire#projets' },
  { nom: 'Contacts', url: '/contacts' },
  { nom: 'Prestataires labellisés', url: '/prestataires-labellises' },
  { nom: 'Collectivités', url: '/collectivites' },
  { nom: 'Associations', url: '/associations' },
  { nom: 'Entreprises', url: '/entreprises' },
  { nom: 'Santé', url: '/sante' },
  { nom: 'NIS 2', url: '/nis2' },
  { nom: 'Abonnement à l’infolettre', url: '/abonnement-infolettre' },
  { nom: 'Confirmation d’abonnement à l’infolettre', url: '/confirmation-abonnement-infolettre' },
  { nom: 'Kit relais', url: '/kit-relais' },
  { nom: 'Intégrer les web components', url: '/integrer-webc' },
  { nom: 'Parcours de sécurisation', url: '/parcours-securisation' },
  { nom: 'Parcours Cyberdépart', url: '/parcours-cyberdepart' },
  { nom: 'Parcours de sécurisation complet', url: '/parcours-securisation-complet' },
  { nom: 'Niveaux de maturité', url: '/niveaux-maturite' },
  { nom: 'Mini-tests', url: '/faire-le-test' },
  { nom: 'Vrai / faux', url: '/vrai-faux' },
  { nom: 'Réflexes cyber', url: '/reflexes-cyber-en-ligne' },
  { nom: 'Hameçonnage', url: '/hameconnage' },
  { nom: 'Conseils cyber', url: '/conseils-cyber' },
  { nom: 'Article de conseil cyber', url: '/conseils-cyber/proteger-sa-messagerie' },
  { nom: 'Guide', url: '/guides/zero-trust' },
  { nom: 'Financements', url: '/financements' },
  { nom: 'Financement', url: '/financements/1' },
  { nom: 'Service', url: '/services/ads' },
  { nom: 'Ressource', url: '/ressources/cyber-dico' },
];

test.describe('L’en-tête rendu côté serveur', () => {
  test.use({ javaScriptEnabled: false });

  test('affiche la navigation de bureau dès le premier rendu', async ({ page }) => {
    await page.goto('/mentions-legales');

    const entête = page.getByRole('banner');
    await expect(entête.locator('.fr-header__body-row')).toHaveCSS('display', 'flex');
    await expect(entête.getByRole('link', { name: 'Guides et ressources' })).toBeVisible();
    await expect(entête.getByRole('button', { name: 'Menu', exact: true, includeHidden: true })).toBeHidden();
  });
});

test('Le menu Contacts et financements se ferme au clic extérieur et à la sélection d’un lien', async ({ page }) => {
  await page.goto('/mentions-legales');
  await page.waitForFunction(() => sessionStorage.getItem('pageSource') === '/mentions-legales');
  const bouton = page.getByRole('button', { name: 'Contacts et financements' });
  const lien = page.getByRole('link', { name: 'Financements', exact: true });

  await bouton.click();
  await expect(lien).toBeVisible();
  await page.getByRole('heading', { level: 1 }).click({ position: { x: 1, y: 1 } });
  await expect(bouton).toHaveAttribute('aria-expanded', 'false');
  await expect(lien).toBeHidden();

  await bouton.click();
  await lien.click();
  await expect(page).toHaveURL('/financements');
  await expect(bouton).toHaveAttribute('aria-expanded', 'false');
  await expect(lien).toBeHidden();
});

test('Un code de session inconnu ramène au formulaire sans recharger le document', async ({ page }) => {
  await page.goto('/mentions-legales');
  await page.route('**/api/sessions-groupe/ABC123', (route) => route.fulfill({ status: 404 }));
  page.once('dialog', (dialogue) => dialogue.accept());
  const documents: string[] = [];
  page.on('request', (requête) => {
    if (requête.isNavigationRequest() && requête.frame() === page.mainFrame()) documents.push(requête.url());
  });

  const questionnaire = '/test-maturite?session-groupe=ABC123';
  await page.goto(questionnaire, { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL('/session-groupe');
  expect(documents).toEqual([new URL(questionnaire, page.url()).href]);

  await page.goBack();
  await expect(page).toHaveURL('/mentions-legales');
});

for (const { nom, url } of pages) {
  test(`La page ${nom} n'a aucune violation grave d'accessibilité`, async ({ page }) => {
    await page.goto(url);

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
    await captureDEcran(configurationAccessibilite, page, nomDeCapture('publiques', url));

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });
}
