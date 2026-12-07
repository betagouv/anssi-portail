import { join } from 'node:path';
import type { ConfigurationAccessibilite } from '@lab-anssi/lib/accessibilite';

export const configurationAccessibilite: ConfigurationAccessibilite = {
  nomProduit: 'MesServicesCyber',
  // Résolu depuis ce fichier : Playwright et le serveur ne tournent pas depuis le même dossier.
  dossierRapport: join(import.meta.dirname, 'rapport'),
  dossierCaptures: join(import.meta.dirname, 'screenshots'),
  // Faux positif de la règle `region` : la prop `ariaLabel` de dsfr-skiplink (ui-kit) masque la propriété
  // native `Element.ariaLabel`, axe croit l'élément nommé et ne voit pas la <nav> de son shadow DOM.
  exclusions: ['dsfr-skiplink'],
};
