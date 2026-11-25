import { captureDEcran, messageDErreur, problemesDAccessibiliteDeLaPage } from '@lab-anssi/lib/accessibilite';
import { expect, test } from '@playwright/test';

import { configurationAccessibilite } from './configurationAccessibilite.js';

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
  { nom: 'Observatoire', url: '/observatoire' },
  { nom: 'Contacts', url: '/contacts' },
  { nom: 'Prestataires labellisés', url: '/prestataires-labellises' },
  { nom: 'Collectivités', url: '/collectivites' },
  { nom: 'Associations', url: '/associations' },
  { nom: 'Entreprises', url: '/entreprises' },
  { nom: 'Santé', url: '/sante' },
  { nom: 'NIS 2', url: '/nis2' },
  { nom: 'Simulateur NIS 2', url: '/simulateur-nis2' },
  { nom: 'Abonnement à l’infolettre', url: '/abonnement-infolettre' },
  { nom: 'Confirmation d’abonnement à l’infolettre', url: '/confirmation-abonnement-infolettre' },
  { nom: 'Kit relais', url: '/kit-relais' },
  { nom: 'Intégrer les web components', url: '/integrer-webc' },
  { nom: 'Cyberdépart : diagnostic gratuit', url: '/cyberdepart/diagnostic-gratuit' },
  { nom: 'Parcours de sécurisation', url: '/parcours-securisation' },
  { nom: 'Parcours Cyberdépart', url: '/parcours-cyberdepart' },
  { nom: 'Parcours de sécurisation complet', url: '/parcours-securisation-complet' },
  { nom: 'Test de maturité', url: '/test-maturite' },
  { nom: 'Niveaux de maturité', url: '/niveaux-maturite' },
  { nom: 'Session de groupe', url: '/session-groupe' },
  { nom: 'Mini-tests', url: '/faire-le-test' },
  { nom: 'Vrai / faux', url: '/vrai-faux' },
  { nom: 'Vrai / faux : quiz', url: '/vrai-faux/quiz' },
  { nom: 'Réflexes cyber', url: '/reflexes-cyber-en-ligne' },
  { nom: 'Réflexes cyber : parcours', url: '/reflexes-cyber-en-ligne/parcours' },
  { nom: 'Exposition', url: '/exposition' },
  { nom: 'Hameçonnage', url: '/hameconnage' },
  { nom: 'Hameçonnage : test', url: '/hameconnage/test' },
  { nom: 'Conseils cyber', url: '/conseils-cyber' },
  { nom: 'Article de conseil cyber', url: '/conseils-cyber/proteger-sa-messagerie' },
  { nom: 'Guide', url: '/guides/zero-trust' },
  { nom: 'Financements', url: '/financements' },
  { nom: 'Financement', url: '/financements/1' },
  { nom: 'Service', url: '/services/ads' },
  { nom: 'Ressource', url: '/ressources/cyber-dico' },
];

const nomDeCapture = (url: string) => `${url === '/' ? 'accueil' : url.slice(1).replaceAll('/', '-')}.png`;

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

for (const { nom, url } of pages) {
  test(`La page ${nom} n'a aucune violation grave d'accessibilité`, async ({ page }) => {
    await page.goto(url);

    const problemes = await problemesDAccessibiliteDeLaPage(configurationAccessibilite, page);
    await captureDEcran(configurationAccessibilite, page, nomDeCapture(url));

    expect(problemes.length, messageDErreur(problemes)).toBe(0);
  });
}
